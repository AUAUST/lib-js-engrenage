import { planningSheetRule } from "#tools/github/issues/planning/constants.ts";
import { issueDraftsDirectory } from "#tools/github/issues/reads/constants.ts";
import type { Globs } from "#types/Globs.ts";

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
