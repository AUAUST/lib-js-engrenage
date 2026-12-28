import { difference, isNonEmptyArray, join } from "@auaust/toolkit/array";

/**
 * The agents `preferred` lists, once each is one of `names`, those it may hold.
 *
 * @throws {Error} One is none of them.
 */
export function selectPreferredAgents(
  preferred: readonly string[],
  names: readonly string[],
): readonly string[] {
  const unknown = difference(preferred, names);

  if (isNonEmptyArray(unknown)) {
    throw new Error(
      `agents.preferred lists ${join(unknown, ", ")}, which neither engrenage nor @auaust/metalbrain recognises; recognised agents: ${join(names, ", ")}`,
    );
  }

  return preferred;
}
