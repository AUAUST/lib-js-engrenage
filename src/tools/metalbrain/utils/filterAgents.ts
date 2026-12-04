import { includes } from "@auaust/toolkit/array";

import type { Agent } from "#metalbrain/runtimes/index.ts";

// @debt narrowing a contributed name to `Agent` holds only while every contribution to `agents.runtimes` augments `Engrenage.AgentRuntimes`
export function filterAgents(
  names: readonly string[],
  runtimes: readonly string[],
): readonly Agent[] {
  return names.filter((name): name is Agent => includes(runtimes, name));
}
