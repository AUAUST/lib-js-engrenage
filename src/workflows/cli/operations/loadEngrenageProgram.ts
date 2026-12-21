import { equals } from "@auaust/toolkit/array";

import {
  isDebugEnvironment,
  program,
  reportCommandError,
  resolveInvocation,
  splitInvocations,
  toDebugVariable,
  type CommandDeclaration,
  type CommandPath,
  type ProgramDeclaration,
  type ProgramLaunch,
  type RunFailure,
} from "#nexus/cli";
import { createReporter, filterReports } from "#nexus/reports";
import { detectPrinter } from "#nexus/scenarios";
import { explainStaleBarrel, resolveRunDebug } from "#tools/nexus";
import { prepareLinkedRun } from "#workflows/cli/operations/prepareLinkedRun.ts";

/**
 * Reports `error`, which keeps the program from running, led by `explanation`
 * when one is given, its stack shown when the program's debug variable is
 * on, and fails the run.
 */
async function reportLoadFailure(
  name: string,
  error: unknown,
  explanation?: string,
): Promise<void> {
  const debugVariable = toDebugVariable(name);

  const debug = isDebugEnvironment(debugVariable);

  const printer = await detectPrinter();

  reportCommandError(error, {
    reporter: createReporter(
      filterReports(printer, () => {
        return debug ? "debug" : "default";
      }),
    ),
    debug,
    debugVariable,
    explanation,
  });

  process.exitCode = 1;
}

// @debt when a linked build is blocked, resolves outside the run, whose memory of the sources read it cannot share: a generator object among a program's commands would be consumed before the run reads it
// @debt resolves the process's arguments a second time, beside the run's own resolution, and reads `process.argv` apart from the argv the run takes
/**
 * Whether every invocation of the process's arguments resolves, in `declaration`,
 * to one of the command paths `paths`; an invocation failing to resolve, such as
 * one whose options read the run context, is none of them.
 */
async function invokesOnly(
  declaration: ProgramDeclaration,
  paths: readonly CommandPath[],
): Promise<boolean> {
  const resolutions = await Promise.allSettled(
    splitInvocations(process.argv.slice(2)).map((args) => {
      return resolveInvocation(declaration, args);
    }),
  );

  return resolutions.every((settled) => {
    return (
      settled.status === "fulfilled" &&
      settled.value.kind === "invocation" &&
      paths.some((path) => {
        return equals(path, settled.value.path);
      })
    );
  });
}

// @debt takes the program's name apart from its root declaration's, since a stale barrel can keep that declaration from loading
/**
 * Loads the engrenage program named `name` for nexus's `launch`: the linked
 * checkout's executable when the working project links another copy, else
 * the program `load` declares. A linked build that cannot run lets only
 * link management run, here; other runs report its fix, as a stale barrel
 * reports its hand fix.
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
     * The command paths managing links, which run whatever the linked
     * checkout's build state.
     */
    linkManagement?: readonly CommandPath[];
    onError?(error: unknown, failure: RunFailure): Promise<void> | void;
  }>,
): Promise<ProgramLaunch | undefined> {
  try {
    const linked = await prepareLinkedRun(executableUrl);

    if (linked.kind === "defer") {
      return void (await import(linked.url));
    }

    const { root, linkManagement = [], ...settings } = await load();

    const declaration = program({ root });

    if (
      linked.kind === "blocked" &&
      !(await invokesOnly(declaration, linkManagement))
    ) {
      return void (await reportLoadFailure(name, linked.error));
    }

    return {
      ...settings,
      program: declaration,
      resolveDebug: resolveRunDebug,
      explain: explainStaleBarrel,
    };
  } catch (error) {
    const explanation = explainStaleBarrel(error);

    if (explanation === undefined) {
      throw error;
    }

    await reportLoadFailure(name, error, explanation);
  }
}
