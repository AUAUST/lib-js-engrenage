import { resolveWithin } from "#foundation/filesystem";
import { withProcessLock } from "#foundation/processes";
import { LockTimeoutError } from "#foundation/processes/errors/LockTimeoutError.ts";
import { checkChanges } from "#workflows/gate/operations/checkChanges.ts";
import { checkProject } from "#workflows/gate/operations/checkProject.ts";
import { checkReadStatements } from "#workflows/gate/operations/checkReadStatements.ts";
import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import type { LoadedConfig } from "#project/config";
import type {
  GateGroupTiming,
  GateMode,
  GateRunOptions,
  GateRunReport,
} from "#workflows/gate/types";

const lockFile = "lock";

const lockTimeout = 5 * 60_000;

const lockLabels = {
  staged: "staged gate",
  worktree: "worktree gate",
  all: "whole-project gate",
} as const satisfies Record<GateMode, string>;

/**
 * Runs the gate on what `mode` selects, one gate at a time in the project. A file
 * a step takes against its resource's `readBy` warns, or fails in `all` mode.
 *
 * @throws {Error} `skip` names no check or is given in another mode than `all`,
 * or a resource names an unknown step.
 */
export async function runGate(
  config: LoadedConfig,
  { mode, audience = "agents", skip = [] }: GateRunOptions,
): Promise<GateRunReport> {
  if (skip.length > 0 && mode !== "all") {
    throw new Error("Only the whole-project gate leaves out steps");
  }

  const resources = await config.resolve("resources");

  const lock = resolveWithin(resources.path("cache.gate"), lockFile);

  const label = lockLabels[mode];

  try {
    // @debt a gate killed by a signal releases the lock while the tools it spawned may still write files
    return await withProcessLock(
      lock,
      {
        label,
        timeout: lockTimeout,
        onWait(holder) {
          config.context.reporter.log(
            `Waiting for the ${holder.label} of process ${holder.pid}, started ${holder.started}…`,
          );
        },
      },
      async () => {
        const groups: GateGroupTiming[] = [];

        const { result, duration } = await measureGateTask([], async () => {
          const conflicts = await checkReadStatements(config);

          if (mode === "all") {
            const report = await checkProject(config, groups, skip);

            return {
              ...report,
              failures: [...conflicts, ...report.failures],
            };
          }

          const report = await checkChanges(config, mode, audience, groups);

          return {
            ...report,
            warnings: [...conflicts, ...report.warnings],
          };
        });

        return {
          ...result,
          timings: { groups, duration },
        };
      },
    );
  } catch (error) {
    if (!(error instanceof LockTimeoutError)) {
      throw error;
    }

    return {
      failures: [
        {
          step: "lock",
          output: `${error.message}; rerun once it finishes, or delete the file if no gate is running.`,
        },
      ],
      warnings: [],
      binding: true,
      checked: {
        scope: 0,
        reused: false,
      },
      timings: {
        groups: [],
        duration: 0,
      },
    };
  }
}
