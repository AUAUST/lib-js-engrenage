import { flatMap } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import { agentShellVariables } from "#metalbrain/runtimes/constants";
import type { ProjectAgents } from "#tools/metalbrain";

export function listGateVariables({
  preferred = [],
  gate,
}: Pick<ProjectAgents, "preferred" | "gate">): readonly string[] {
  if (gate.hook === false) {
    return [];
  }

  return flatMap(preferred, (agent) => {
    const variable = getOwn(agentShellVariables, agent);

    return variable === undefined ? [] : [variable];
  });
}
