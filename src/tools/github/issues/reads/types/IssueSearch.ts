import type { IssueSearchState } from "#tools/github/issues/reads/types/IssueSearchState";
import type { IssueSummary } from "#tools/github/issues/reads/types/IssueSummary";

export interface IssueSearch {
  readonly repository: string;
  readonly query: string | undefined;
  readonly state: IssueSearchState;
  readonly issues: readonly IssueSummary[];
}
