import { map } from "@auaust/toolkit/array";

import { loadInstructionInputs } from "#metalbrain/commands/operations/loadInstructionInputs.ts";
import { checkAgents, type AgentCheckFinding } from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { File } from "#types";

/**
 * What metalbrain finds in the integration of the project's preferred agents,
 * after each one `agents.claudeSettings` leaves without hook synchronization.
 * Formats the pending writes first, as they are compared with formatted output.
 */
export async function checkProjectAgents(
  source: ProjectSource,
): Promise<readonly AgentCheckFinding[]> {
  await source.formatWrites();

  const { claudeSettings, preferred = [] } = await source.loadAgents();

  const disabled = claudeSettings === false ? preferred : [];

  return [
    ...map(disabled, (agent): AgentCheckFinding => {
      return {
        agent,
        status: "disabled",
        message: `${agent} hook synchronization is disabled by ${source.describeOption("claudeSettings")}`,
      };
    }),
    ...(await checkAgents({
      ...(await loadInstructionInputs(source)),
      async format(content: string, file: File) {
        return (await source.host.format?.(content, file)) ?? content;
      },
    })),
  ];
}
