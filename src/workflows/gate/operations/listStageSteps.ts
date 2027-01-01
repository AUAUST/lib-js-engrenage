import { includes } from "@auaust/toolkit/array";

import { loadLazy } from "#foundation/modules";
import { codeSteps } from "#workflows/gate/constants";
import { listCommandSteps } from "#workflows/gate/operations/listCommandSteps.ts";
import type { LoadedConfig } from "#project/config";
import type { GateStage } from "#project/gate";
import type { GateStep } from "#workflows/gate/apis";

/**
 * The steps the gate runs for `audience`, by stage; for agents, the `commands`
 * stage ends with the agents' commands. With `agentFilesOnly`, for changes
 * `listAgentFiles` lists alone, leaves out those commands and `codeSteps`.
 */
export async function listStageSteps(
  config: LoadedConfig,
  audience: GateStep["audience"],
  { agentFilesOnly = false }: { agentFilesOnly?: boolean } = {},
): Promise<Record<GateStage, GateStep[]>> {
  const contributions = await config.context.registry.contributions(
    "gate.steps",
    config,
  );

  const steps: Record<GateStage, GateStep[]> = {
    generate: [],
    fixes: [],
    checks: [],
    commands: [],
    warnings: [],
  };

  for (const { entry } of contributions) {
    if (audience === "everyone" && entry.audience !== "everyone") {
      continue;
    }

    if (agentFilesOnly && includes(codeSteps, entry.name)) {
      continue;
    }

    steps[entry.stage].push({
      audience: entry.audience,
      name: entry.name,
      exclusive: entry.exclusive === true,
      async run(changes) {
        const run = await loadLazy(entry);

        return run(config, changes);
      },
    });
  }

  if (audience === "everyone" || agentFilesOnly) {
    return steps;
  }

  steps.commands.push(...(await listCommandSteps(config)));

  return steps;
}
