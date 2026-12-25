import { map } from "@auaust/toolkit/array";

import { loadAgentRuntimes } from "#tools/metalbrain/operations/loadAgentRuntimes.ts";
import type { ConfigResolver } from "#project/config";

/**
 * The names `agents.preferred` may hold: those of `loadAgentRuntimes`.
 *
 * @throws {Error} The metalbrain package the project declares is not installed.
 */
export async function loadAgentNames(
  config: ConfigResolver,
): Promise<readonly string[]> {
  return map(await loadAgentRuntimes(config), ({ name }) => name);
}
