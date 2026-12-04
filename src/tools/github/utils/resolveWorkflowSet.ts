import { every, find } from "@auaust/toolkit/array";

import { workflowSetNames, workflowSets } from "#tools/github/constants.ts";
import type { ResolvedTraits } from "#project/presets/index.ts";
import type { WorkflowSetName } from "#tools/github/types/WorkflowSetName.ts";
import type { PackageName } from "#types/PackageName.ts";

export function resolveWorkflowSet({
  traits,
  hasDependency,
}: {
  traits: ResolvedTraits;
  hasDependency(name: PackageName): boolean;
}): WorkflowSetName | false {
  return (
    find(workflowSetNames, (name) => {
      return (
        traits[workflowSets[name].trait] &&
        every(workflowSets[name].requires, hasDependency)
      );
    }) ?? false
  );
}
