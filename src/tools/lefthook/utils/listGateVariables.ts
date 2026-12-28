import { find, flatMap } from "@auaust/toolkit/array";
import type { HostedAgent } from "@auaust/metalbrain/hosting/v1";

import type { ProjectAgents } from "#tools/metalbrain";

export function listGateVariables(
  { preferred = [], gate }: Pick<ProjectAgents, "preferred" | "gate">,
  runtimes: readonly HostedAgent[],
): readonly string[] {
  if (gate.hook === false) {
    return [];
  }

  return flatMap(preferred, (agent) => {
    return find(runtimes, ({ name }) => name === agent)?.shellVariable ?? [];
  });
}
