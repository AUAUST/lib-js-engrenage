import { deduplicate, map } from "@auaust/toolkit/array";

import { recognisedAgents } from "#tools/metalbrain/constants";
import type { ConfigResolver } from "#project/config";

/**
 * The names of the agents engrenage recognises and of the runtimes
 * registered in `config`.
 */
export async function listAgentNames(
  config: ConfigResolver,
): Promise<readonly string[]> {
  const runtimes = await config.context.registry.contributions(
    "agents.runtimes",
    config,
  );

  return deduplicate([
    ...map(recognisedAgents, ({ name }) => name),
    ...map(runtimes, ({ entry }) => entry.name),
  ]);
}
