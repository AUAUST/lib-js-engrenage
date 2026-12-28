import { loadLazy } from "#foundation/modules";
import type { LoadedConfig } from "#project/config";
import type { GateStepEntry } from "#project/gate";
import type { GateStep } from "#workflows/gate/apis";

/**
 * The whole-project checks of the contributed steps `selects` keeps, in
 * contribution order.
 */
export async function listProjectChecks(
  config: LoadedConfig,
  selects: (entry: GateStepEntry) => boolean,
): Promise<GateStep[]> {
  const contributions = await config.context.registry.contributions(
    "gate.steps",
    config,
  );

  const steps: GateStep[] = [];

  for (const { entry } of contributions) {
    const { check } = entry;

    if (check === undefined || !selects(entry)) {
      continue;
    }

    steps.push({
      audience: entry.audience,
      name: entry.name,
      exclusive: entry.exclusive === true,
      async run() {
        const run = await loadLazy(check);

        return run(config);
      },
    });
  }

  return steps;
}
