import { keys } from "@auaust/toolkit/object";

import { runPhases, verbosityFlags } from "#nexus/cli/constants";
import { createPendingReporter } from "#nexus/cli/factories/createPendingReporter.ts";
import { dropClosedOutput } from "#nexus/cli/operations/dropClosedOutput.ts";
import { executeProgram } from "#nexus/cli/operations/executeProgram.ts";
import { isDebugEnvironment } from "#nexus/cli/operations/isDebugEnvironment.ts";
import { reportCommandError } from "#nexus/cli/operations/reportCommandError.ts";
import { resolveRun } from "#nexus/cli/operations/resolveRun.ts";
import { withRunContext } from "#nexus/cli/operations/withRunContext.ts";
import { createRun } from "#nexus/cli/utils/createRun.ts";
import { isCommandUsageError } from "#nexus/cli/utils/isCommandUsageError.ts";
import { timingsEntry } from "#nexus/cli/utils/timingsEntry.ts";
import { toDebugVariable } from "#nexus/cli/utils/toDebugVariable.ts";
import type {
  CommandPath,
  FailureDescriber,
  ProgramDeclaration,
  Resolution,
  RunContext,
  RunOptionValues,
  RunResolution,
  RunSettings,
  VerbosityFlag,
} from "#nexus/cli/types";
import type { Reporter, Verbosity } from "#nexus/reports";
import type { OpenOutput, Output, ScenarioPrinters } from "#nexus/scenarios";

const abortingSignals = ["SIGHUP", "SIGINT", "SIGTERM"] as const;

function readProcessStart(): number {
  return 0;
}

function readRunTimings(
  startup: PerformanceMeasure,
  started: number,
): PerformanceEntry[] {
  const entries = [
    ...performance.getEntriesByType("mark"),
    ...performance.getEntriesByType("measure"),
  ];

  return [startup, ...entries.filter(({ startTime }) => startTime >= started)];
}

function readScenario(resolution: RunResolution): string | undefined {
  return resolution.kind === "takeOver" ? undefined : resolution.scenario;
}

function readPrinters(resolution: RunResolution): ScenarioPrinters | undefined {
  return resolution.kind === "invocation" &&
    resolution.declaration.kind === "parsing"
    ? resolution.declaration.printers
    : undefined;
}

function isFailingExitCode(code: typeof process.exitCode): boolean {
  return code != null && Number(code) !== 0;
}

function describeStop(position: number, total: number): string {
  const skipped = position + 1 === total
    ? `invocation ${total}`
    : `invocations ${position + 1} to ${total}`;

  return position === total
    ? `invocation ${position} failed`
    : `invocation ${position} failed; ${skipped} did not run`;
}

async function settleFailureDebug(
  resolveDebug: RunSettings["resolveDebug"],
  context: RunContext,
): Promise<void> {
  try {
    await resolveDebug?.(context);
  } catch {
    return;
  }
}

function listenForAborts(signal: AbortSignal | undefined): {
  signal: AbortSignal;
  stopListening(): void;
} {
  const controller = new AbortController();

  function stopListening() {
    for (const aborting of abortingSignals) {
      process.off(aborting, abort);
    }
  }

  function abort(received: NodeJS.Signals) {
    controller.abort();
    stopListening();

    process.kill(process.pid, received);
  }

  for (const aborting of abortingSignals) {
    process.once(aborting, abort);
  }

  return {
    signal: signal === undefined
      ? controller.signal
      : AbortSignal.any([controller.signal, signal]),
    stopListening,
  };
}

/** @effectful */
function reportFailure(
  error: unknown,
  {
    explain,
    ...settings
  }: {
    reporter: Reporter;
    debug: boolean;
    debugVariable: string;
    explain: ((error: unknown) => string | undefined) | undefined;
    describe: FailureDescriber | undefined;
  },
): void {
  process.exitCode = 1;

  if (isCommandUsageError(error)) {
    return void settings.reporter.error(error.message);
  }

  reportCommandError(error, { ...settings, explanation: explain?.(error) });
}

/**
 * Runs `program` on `argv`, the process's by default, within its run context,
 * printing through `output` for the run's scenario at the verbosity its run
 * options set, else `debug` when `<ROOT>_DEBUG` is `1` or `true` or once a
 * consumer calls the run's `enableDebug`. A failure sets exit code 1.
 */
export async function runProgram(
  program: ProgramDeclaration,
  {
    output,
    extensions = [],
    argv = process.argv,
    signal,
    onError,
    resolveDebug,
    explain,
  }: RunSettings & {
    /**
     * Where the run prints, opened once its scenario resolves.
     */
    readonly output: Output;
  },
): Promise<void> {
  const startup = performance.measure(runPhases.startup);
  const started = performance.now();

  dropClosedOutput(process.stdout);
  dropClosedOutput(process.stderr);

  const debugVariable = toDebugVariable(program.root.name);

  let flag: VerbosityFlag | undefined;

  let unflagged: Verbosity = isDebugEnvironment(debugVariable)
    ? "debug"
    : "default";

  function getVerbosity(): Verbosity {
    return flag === undefined ? unflagged : verbosityFlags[flag];
  }

  const args = argv.slice(2);

  const { reporter: runReporter, settle } = createPendingReporter();

  let path: CommandPath | undefined;

  let opened: OpenOutput | undefined;

  let timed = false;

  let describe: FailureDescriber | undefined;

  async function open(
    request: {
      scenario?: string | undefined;
      printers?: ScenarioPrinters | undefined;
    } = {},
  ): Promise<OpenOutput> {
    opened = await output.open({
      ...request,
      verbosity: getVerbosity,
      readStart: readProcessStart,
    });

    settle(opened.reporter);

    return opened;
  }

  function setRunOptions(runOptions: RunOptionValues) {
    flag = keys(verbosityFlags)
      .filter((name) => {
        return runOptions[name] === true;
      })
      .at(-1);

    timed = runOptions.timings === true;
  }

  async function createSegment(
    session: OpenOutput,
    invocation: Resolution,
  ): Promise<{ reporter: Reporter; start(): void }> {
    let started = performance.now();

    function start() {
      started = performance.now();
    }

    const reporter = await session.fork({
      printers: readPrinters(invocation),
      readStart: () => started,
    });

    return { reporter, start };
  }

  function enableDebug() {
    unflagged = "debug";
  }

  function reportTimings() {
    const entry = timingsEntry(readRunTimings(startup, started));

    if (timed && opened !== undefined && getVerbosity() !== "silent") {
      opened.print(entry);
    } else {
      runReporter.debug(entry);
    }
  }

  const { signal: runSignal, stopListening } = listenForAborts(signal);

  const runScope: RunContext = {
    signal: runSignal,
    reporter: runReporter,
    run: createRun({ reporter: runReporter, enableDebug }),
  };

  async function runChain(
    session: OpenOutput,
    invocations: Extract<RunResolution, { kind: "chain" }>["invocations"],
  ): Promise<void> {
    const segments = await Promise.all(
      invocations.map(async (invocation) => {
        return {
          invocation,
          ...(await createSegment(session, invocation)),
        };
      }),
    );

    for (const [index, { invocation, reporter, start }] of segments.entries()) {
      const position = index + 1;

      start();

      describe = invocation.describe;

      try {
        await withRunContext({ ...runScope, reporter }, () => {
          return executeProgram(program, invocation, {
            output,
            extensions,
            scope: `invocation ${position}`,
          });
        });
      } catch (error) {
        if (!runSignal.aborted) {
          runReporter.warn(describeStop(position, invocations.length));
        }

        throw error;
      }

      if (isFailingExitCode(process.exitCode)) {
        return void runReporter.warn(
          describeStop(position, invocations.length),
        );
      }
    }

    runReporter.complete(`${invocations.length} invocations completed`);
  }

  try {
    await withRunContext(runScope, async () => {
      const resolution = await resolveRun(program, args, {
        output,
        extensions,
      });

      path = resolution.path;

      setRunOptions(resolution.runOptions);

      const session = await open({
        scenario: resolution.runOptions.output ?? readScenario(resolution),
        printers: readPrinters(resolution),
      });

      if (resolution.kind === "invocation") {
        describe = resolution.describe;
      }

      await (resolution.kind === "chain"
        ? runChain(session, resolution.invocations)
        : executeProgram(program, resolution, { output, extensions }));
    });
  } catch (error) {
    if (runSignal.aborted) {
      return void opened?.finish();
    }

    if (opened === undefined) {
      await open();
    }

    async function report(): Promise<void> {
      if (
        flag === undefined &&
        unflagged !== "debug" &&
        !isCommandUsageError(error)
      ) {
        await settleFailureDebug(resolveDebug, runScope);
      }

      reportFailure(error, {
        reporter: runReporter,
        debug: getVerbosity() === "debug",
        debugVariable,
        explain,
        describe,
      });
    }

    await (onError === undefined
      ? report()
      : onError(error, {
          args,
          path,
          reporter: runReporter,
          report,
        }));
  } finally {
    stopListening();
  }

  if (!runSignal.aborted) {
    reportTimings();
  }

  opened?.finish();
}
