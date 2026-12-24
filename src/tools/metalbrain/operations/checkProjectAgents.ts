import { map } from "@auaust/toolkit/array";

import { loadInstructionInputs } from "#metalbrain/commands";
import { checkAgents, type AgentCheckFinding } from "#metalbrain/runtimes";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { loadInstructionFormatter } from "#tools/metalbrain/operations/loadInstructionFormatter.ts";
import type { LoadedConfig } from "#project/config";

/**
 * What metalbrain finds in the integration of the project's preferred agents,
 * after each one `agents.claudeSettings` leaves without hook synchronization.
 */
export async function checkProjectAgents(
  config: LoadedConfig,
): Promise<readonly AgentCheckFinding[]> {
  const { claudeSettings, preferred = [] } = await config.resolve("agents");

  const disabled = claudeSettings === false ? preferred : [];

  return [
    ...map(disabled, (agent): AgentCheckFinding => {
      return {
        agent,
        status: "disabled",
        message: `${agent} hook synchronization is disabled in engrenage config`,
      };
    }),
    ...(await checkAgents({
      ...(await loadInstructionInputs(createProjectSource(config))),
      format: await loadInstructionFormatter(config),
    })),
  ];
}
