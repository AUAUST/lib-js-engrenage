import { planningSheetRule } from "#tools/github/issues/planning/constants";
import { issueDraftsDirectory } from "#tools/github/issues/reads/constants";
import type { Globs } from "#types/Globs";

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
