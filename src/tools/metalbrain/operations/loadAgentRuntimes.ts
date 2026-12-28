import { map } from "@auaust/toolkit/array";
import type { HostedAgent } from "@auaust/metalbrain/hosting/v1";

import { recognisedAgents } from "#tools/metalbrain/constants";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver } from "#project/config";

/**
 * The agents engrenage recognises, one of the metalbrain package the project
 * declares replacing the one of its name. Reads no option, as `agents.preferred`
 * awaits this answer.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function loadAgentRuntimes(
  config: ConfigResolver,
): Promise<readonly HostedAgent[]> {
  const { root } = config.context;

  const metalbrain = (await declaresMetalbrain(root))
    ? await loadMetalbrain(root, ["listAgents"])
    : undefined;

  const agents: readonly HostedAgent[] = [
    ...recognisedAgents,
    ...((await metalbrain?.listAgents()) ?? []),
  ];

  const byName = new Map(map(agents, (agent) => [agent.name, agent] as const));

  return [...byName.values()];
}
