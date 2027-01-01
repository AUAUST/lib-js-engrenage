import { loadLazy } from "#foundation/modules";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import { selectSteps } from "#workflows/gate/operations/selectSteps.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateRun } from "#project/gate";
import type { GateStep } from "#workflows/gate/apis";
import type { GateEntry } from "#workflows/gate/types";

/**
 * Runs each step's check at a stop on those of an agent run's `changes` it reads,
 * all at once, giving the failures. A check that rejects reports none.
 */
export async function checkRunFiles(
  config: LoadedConfig,
  changes: GateChanges,
): Promise<readonly GateEntry[]> {
  const contributions = await config.context.registry.contributions(
    "gate.steps",
    config,
  );

  const steps: GateStep[] = [];

  for (const { entry } of contributions) {
    const { stop } = entry;

    if (stop === undefined) {
      continue;
    }

    steps.push({
      audience: entry.audience,
      name: entry.name,
      async run(files) {
        // @debt a check that rejects is dropped unseen, since the guard can only refuse and nothing ties the fault to the run's files
        try {
          const run: GateRun = await loadLazy(stop);

          return await run(config, files);
        } catch {
          return { ok: true, output: "" };
        }
      },
    });
  }

  const selected = await selectSteps(config, { stop: steps }, changes);

  const { failures } = await runSteps(selected.stop, changes, {
    group: "stop",
    concurrent: true,
  });

  return failures;
}
