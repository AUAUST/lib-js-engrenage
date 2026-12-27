import {
  program,
  type CommandDeclaration,
  type CommandPath,
  type ExtensionDeclaration,
  type ProgramDeclaration,
  type RunContext,
  type RunFailure,
} from "@auaust/extendo";
import { splitInvocations } from "@auaust/extendo/chain";
import {
  isDebugEnvironment,
  reportCommandError,
  resolveInvocation,
  toDebugVariable,
  type ResolutionSettings,
} from "@auaust/extendo/engine";
import { defaultExtensions } from "@auaust/extendo/extensions";
import { scenarioOutput, type Output } from "@auaust/extendo/scenarios";
import { equals, every, map, some } from "@auaust/toolkit/array";
import { awaitAllSettled } from "@auaust/toolkit/async";
import type { ProgramLaunch } from "@auaust/extendo/launch";

import { explainStaleBarrel, resolveRunDebug } from "#tools/extendo";
import { prepareLinkedRun } from "#workflows/cli/operations/prepareLinkedRun.ts";

/**
 * Reports `error`, which keeps the program from running, led by `explanation`
 * when one is given, its stack shown when the program's debug variable is
 * on, and fails the run.
 */
async function reportLoadFailure(
  output: Output,
  name: string,
  error: unknown,
  explanation?: string,
): Promise<void> {
  const debugVariable = toDebugVariable(name);

  const debug = isDebugEnvironment(debugVariable);

  const { reporter, finish } = await output.open({
    verbosity: () => {
      return debug ? "debug" : "default";
    },
    readStart: () => 0,
  });

  reportCommandError(error, {
    reporter,
    debug,
    debugVariable,
    explanation,
  });

  finish();

  process.exitCode = 1;
}

// @debt prints before the run resolves its options, so `--silent` and `--output` do not reach it, as extendo offers no hook reporting before an invocation
async function reportWarnings(
  output: Output,
  warnings: readonly string[],
): Promise<void> {
  const { reporter, finish } = await output.open({
    verbosity: () => "default",
    readStart: () => 0,
  });

  for (const warning of warnings) {
    reporter.warn(warning);
  }

  finish();
}

// @debt when a linked build is blocked or warned of, resolves outside the run, whose memory of the sources read it cannot share: a generator object among a program's commands would be consumed before the run reads it
// @debt resolves the process's arguments a second time, beside the run's own resolution, and reads `process.argv` apart from the argv the run takes
/**
 * Whether every invocation of the process's arguments resolves, in `declaration`,
 * to one of the command paths `paths`; an invocation failing to resolve, such as
 * one whose options read the run context, is none of them.
 */
async function invokesOnly(
  declaration: ProgramDeclaration,
  paths: readonly CommandPath[],
  settings: ResolutionSettings,
): Promise<boolean> {
  const [resolutions, failures] = await awaitAllSettled(
    map(splitInvocations(process.argv.slice(2)), (args) => {
      return resolveInvocation(declaration, args, settings);
    }),
  );

  if (failures.length > 0) {
    return false;
  }

  return every(resolutions, (resolution) => {
    return (
      resolution.kind === "invocation" &&
      some(paths, (path) => equals(path, resolution.path))
    );
  });
}

// @debt takes the program's name apart from its root declaration's, since a stale barrel can keep that declaration from loading
/**
 * Loads the engrenage program `name` for extendo's `launch`: the linked checkout's
 * executable when the project links another copy, else `load`'s. Outside link
 * management, a linked build that cannot run ends the run with its fix, and other
 * stale linked builds only warn.
 *
 * @returns The program to launch, or `undefined` once the run is over.
 * @throws {unknown} What `load` throws other than a stale barrel.
 */
export async function loadEngrenageProgram(
  name: string,
  executableUrl: string,
  load: () => Promise<{
    root: CommandDeclaration;
    /**
     * The default ones when absent.
     */
    extensions?: readonly ExtensionDeclaration[];
    /**
     * The command paths managing links, which run whatever the linked
     * checkout's build state.
     */
    linkManagement?: readonly CommandPath[];
    onError?(error: unknown, failure: RunFailure): Promise<void> | void;
    /**
     * Settles a failing run's debug level, by default from the `debug` key of
     * the engrenage config.
     */
    resolveDebug?(context: RunContext): Promise<void>;
  }>,
): Promise<ProgramLaunch | undefined> {
  const output = scenarioOutput();

  try {
    const linked = await prepareLinkedRun(executableUrl);

    if (linked.kind === "defer") {
      return void (await import(linked.url));
    }

    const {
      root,
      extensions = defaultExtensions,
      linkManagement = [],
      resolveDebug = resolveRunDebug,
      ...settings
    } = await load();

    const declaration = program({ root });

    const reportsLinks = (
      (linked.kind === "blocked" || linked.warnings.length > 0) &&
      !(await invokesOnly(declaration, linkManagement, { output, extensions }))
    );

    if (reportsLinks) {
      if (linked.kind === "blocked") {
        return void (await reportLoadFailure(output, name, linked.error));
      }

      await reportWarnings(output, linked.warnings);
    }

    return {
      ...settings,
      program: declaration,
      output,
      extensions,
      resolveDebug,
      explain: explainStaleBarrel,
    };
  } catch (error) {
    const explanation = explainStaleBarrel(error);

    if (explanation === undefined) {
      throw error;
    }

    await reportLoadFailure(output, name, error, explanation);
  }
}
