import type { IssueCheckout } from "#metalbrain/planning/issues/contract/types/IssueCheckout.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { LocalCommit } from "#metalbrain/planning/issues/contract/types/LocalCommit.ts";

export interface LocalCommits {
  readonly checkouts: readonly IssueCheckout[];
  closedBy(issue: IssueLocation): LocalCommit | undefined;
  towards(issue: IssueLocation): readonly LocalCommit[];
  closes(issue: IssueLocation): readonly LocalCommit[];
}
