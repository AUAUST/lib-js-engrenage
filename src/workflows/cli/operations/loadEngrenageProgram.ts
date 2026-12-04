import { nodeCondition } from "#constants";
import { addImportConditions } from "#foundation/modules/index.ts";
import {
  isDebugEnvironment,
  program,
  reportCommandError,
  toDebugVariable,
  type CommandDeclaration,
  type ProgramLaunch,
  type RunFailure,
} from "#nexus/cli/index.ts";
import { createReporter, filterReports } from "#nexus/reports/index.ts";
import { detectPrinter } from "#nexus/scenarios/index.ts";
import { explainStaleBarrel, resolveRunDebug } from "#tools/nexus/index.ts";
import { prepareLinkedRun } from "#workflows/cli/operations/prepareLinkedRun.ts";

/**
 * Reports `error` with its hand fix, its stack shown when the program's debug
 * variable is on, and fails the run.
 */
async function reportStaleBarrel(
  name: string,
  error: unknown,
  explanation: string,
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

// @debt takes the program's name apart from its root declaration's, since a stale barrel can keep that declaration from loading
/**
 * Loads the engrenage program named `name` for nexus's `launch`: the linked
 * checkout's executable when the working project links another copy of the
 * package, else the program `load` declares, under engrenage's Node condition,
 * with the configured debug and stale-barrel explanation. Reports a stale barrel
 * blocking it with its hand fix.
 *
 * @returns The program to launch, or `undefined` once the run is over.
 * @throws {Error} When the linked checkout's build is older than its sources or
 * lacks the running executable's file.
 * @throws {unknown} What `load` throws other than a stale barrel.
 */
export async function loadEngrenageProgram(
  name: string,
  executableUrl: string,
  load: () => Promise<{
    root: CommandDeclaration;
    onError?(error: unknown, failure: RunFailure): Promise<void> | void;
  }>,
): Promise<ProgramLaunch | undefined> {
  try {
    const deferred = await prepareLinkedRun(executableUrl);

    if (deferred !== undefined) {
      return void (await import(deferred));
    }

    addImportConditions([nodeCondition]);

    const { root, ...settings } = await load();

    return {
      ...settings,
      program: program({ root }),
      resolveDebug: resolveRunDebug,
      explain: explainStaleBarrel,
    };
  } catch (error) {
    const explanation = explainStaleBarrel(error);

    if (explanation === undefined) {
      throw error;
    }

    await reportStaleBarrel(name, error, explanation);
  }
}
