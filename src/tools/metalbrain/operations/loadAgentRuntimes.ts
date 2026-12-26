import { map } from "@auaust/toolkit/array";
import type { AgentRuntime } from "@auaust/metalbrain/runtimes";

import { recognisedAgents } from "#tools/metalbrain/constants";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver } from "#project/config";

type RecognisedAgent = Pick<AgentRuntime, "name" | "variables">;

/**
 * The agents engrenage recognises, one of the metalbrain package the project
 * declares replacing the one of its name. Reads no option, as `agents.preferred`
 * awaits this answer.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function loadAgentRuntimes(
  config: ConfigResolver,
): Promise<readonly RecognisedAgent[]> {
  const { root } = config.context;

  const packaged = (await declaresMetalbrain(root))
    ? await loadMetalbrain(root, "commands/constants")
    : undefined;

  const agents: readonly RecognisedAgent[] = [
    ...recognisedAgents,
    ...(packaged?.ownAgents ?? []),
  ];

  const byName = new Map(map(agents, (agent) => [agent.name, agent] as const));

  return [...byName.values()];
}
