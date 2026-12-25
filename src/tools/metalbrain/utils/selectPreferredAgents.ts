import { difference, includes, isNonEmptyArray } from "@auaust/toolkit/array";

import type { Agent } from "#metalbrain/workspace";

// @debt narrowing a contributed name to `Agent` holds only while every contributed runtime augments `Metalbrain.AgentRuntimes`
/**
 * The agents `preferred` lists, each one of `names`, those an agent may have.
 *
 * @throws {Error} One is none of them.
 */
export function selectPreferredAgents(
  preferred: readonly string[],
  names: readonly string[],
): readonly Agent[] {
  const unknown = difference(preferred, names);

  if (isNonEmptyArray(unknown)) {
    throw new Error(
      `agents.preferred lists ${unknown.join(", ")}, which no active agent runtime contributes; active runtimes: ${names.join(", ")}`,
    );
  }

  return preferred.filter((name): name is Agent => includes(names, name));
}
