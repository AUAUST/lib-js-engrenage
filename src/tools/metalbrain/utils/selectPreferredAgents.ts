import {
  difference,
  filter,
  includes,
  isNonEmptyArray,
  join,
} from "@auaust/toolkit/array";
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
      `agents.preferred lists ${join(unknown, ", ")}, which neither engrenage nor @auaust/metalbrain recognises; recognised agents: ${join(names, ", ")}`,
    );
  }

  return filter(preferred, (name): name is Agent => includes(names, name));
}
