import { difference, includes, isNonEmptyArray } from "@auaust/toolkit/array";
import type { Agent } from "@auaust/metalbrain/workspace";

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
      `agents.preferred lists ${unknown.join(", ")}, which neither engrenage nor @auaust/metalbrain recognises; recognised agents: ${names.join(", ")}`,
    );
  }

  return preferred.filter((name): name is Agent => includes(names, name));
}
