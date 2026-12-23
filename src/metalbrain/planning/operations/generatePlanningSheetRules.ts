import { planningSheetRule } from "#metalbrain/planning/constants";
import { issueDraftsDirectory } from "#metalbrain/planning/issues/reads/constants";
import type { Globs } from "#types";

export function generatePlanningSheetRules(): Promise<
  readonly { name: string; paths: Globs; directives: readonly string[] }[]
> {
  return Promise.resolve([
    {
      name: planningSheetRule,
      paths: [`${issueDraftsDirectory}**`],
      directives: [planningSheetRule],
    },
  ]);
}
