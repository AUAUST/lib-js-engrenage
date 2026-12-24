import type { AgentRuntime } from "#metalbrain/runtimes";
import type { ProjectAgents } from "#tools/metalbrain";

export function listGateVariables(
  { preferred = [], gate }: Pick<ProjectAgents, "preferred" | "gate">,
  runtimes: readonly Pick<AgentRuntime, "name" | "variables">[],
): readonly string[] {
  if (gate.hook === false) {
    return [];
  }

  return preferred.flatMap((agent) => {
    return runtimes.find(({ name }) => name === agent)?.variables?.shell ?? [];
  });
}
