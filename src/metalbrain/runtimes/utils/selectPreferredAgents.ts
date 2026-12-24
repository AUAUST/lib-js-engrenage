import { difference, includes, isNonEmptyArray } from "@auaust/toolkit/array";

import type { Agent } from "#metalbrain/workspace";

// @debt narrowing a contributed name to `Agent` holds only while every contributed runtime augments `Metalbrain.AgentRuntimes`
/**
 * The agents `preferred` lists, each naming one of the active runtimes.
 *
 * @throws {Error} One is no active runtime.
 */
export function selectPreferredAgents(
  preferred: readonly string[],
  {
    runtimes,
    option,
  }: {
    /**
     * The names an agent may have.
     */
    runtimes: readonly string[];
    /**
     * Where the project sets `preferred`, as the error says it.
     */
    option: string;
  },
): readonly Agent[] {
  const unknown = difference(preferred, runtimes);

  if (isNonEmptyArray(unknown)) {
    throw new Error(
      `${option} lists ${unknown.join(", ")}, which no active agent runtime contributes; active runtimes: ${runtimes.length > 0 ? runtimes.join(", ") : "none"}`,
    );
  }

  return preferred.filter((name): name is Agent => includes(runtimes, name));
}
