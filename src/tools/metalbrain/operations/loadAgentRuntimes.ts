import { map } from "@auaust/toolkit/array";

import { recognisedAgents } from "#tools/metalbrain/constants";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { ConfigResolver } from "#project/config";

type RecognisedAgent = Pick<AgentRuntime, "name" | "variables">;

/**
 * The agents engrenage recognises, a runtime registered in `config` replacing
 * the one of its name, and one of the metalbrain package the project declares
 * replacing either. Reads no option, as `agents.preferred` awaits this answer.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function loadAgentRuntimes(
  config: ConfigResolver,
): Promise<readonly RecognisedAgent[]> {
  const { registry, root } = config.context;

  const contributions = await registry.contributions("agents.runtimes", config);

  const packaged = (await declaresMetalbrain(root))
    ? await loadMetalbrain(root, "commands/constants")
    : undefined;

  const agents: readonly RecognisedAgent[] = [
    ...recognisedAgents,
    ...map(contributions, ({ entry }) => entry),
    ...(packaged?.ownAgents ?? []),
  ];

  const byName = new Map(map(agents, (agent) => [agent.name, agent] as const));

  return [...byName.values()];
}
