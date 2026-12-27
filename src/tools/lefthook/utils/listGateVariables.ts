import { find, flatMap } from "@auaust/toolkit/array";
import type { AgentRuntime } from "@auaust/metalbrain/runtimes";

import type { ProjectAgents } from "#tools/metalbrain";

export function listGateVariables(
  { preferred = [], gate }: Pick<ProjectAgents, "preferred" | "gate">,
  runtimes: readonly Pick<AgentRuntime, "name" | "variables">[],
): readonly string[] {
  if (gate.hook === false) {
    return [];
  }

  return flatMap(preferred, (agent) => {
    return find(runtimes, ({ name }) => name === agent)?.variables?.shell ?? [];
  });
}
