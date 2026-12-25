import { map } from "@auaust/toolkit/array";

import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import { recognisedAgents } from "#tools/metalbrain/constants";
import { declaresMetalbrain } from "#tools/metalbrain/package";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { LoadedConfig } from "#project/config";

type RecognisedAgent = Pick<AgentRuntime, "name" | "variables">;

/**
 * The agents engrenage recognises, a runtime registered in `config` replacing
 * the one of its name, and one of the metalbrain package the project declares
 * replacing either.
 */
export async function loadAgentRuntimes(
  config: LoadedConfig,
): Promise<readonly RecognisedAgent[]> {
  const { registry, root } = config.context;

  const contributions = await registry.contributions("agents.runtimes", config);

  const source = (await declaresMetalbrain(root))
    ? await loadSyncSource(config)
    : undefined;

  const packaged = (await source?.loadRuntimes()) ?? [];

  const agents: readonly RecognisedAgent[] = [
    ...recognisedAgents,
    ...map(contributions, ({ entry }) => entry),
    ...packaged,
  ];

  const byName = new Map(map(agents, (agent) => [agent.name, agent] as const));

  return [...byName.values()];
}
