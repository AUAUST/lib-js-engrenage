import type { IssueSearchState } from "#metalbrain/planning/issues/reads/types/IssueSearchState.ts";
import type { IssueSummary } from "#metalbrain/planning/issues/reads/types/IssueSummary.ts";

export interface IssueSearch {
  readonly repository: string;
  readonly query: string | undefined;
  readonly state: IssueSearchState;
  readonly issues: readonly IssueSummary[];
}
