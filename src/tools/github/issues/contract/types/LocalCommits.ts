import type { IssueCheckout } from "#tools/github/issues/contract/types/IssueCheckout.ts";
import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";
import type { LocalCommit } from "#tools/github/issues/contract/types/LocalCommit.ts";

export interface LocalCommits {
  readonly checkouts: readonly IssueCheckout[];
  closedBy(issue: IssueLocation): LocalCommit | undefined;
  towards(issue: IssueLocation): readonly LocalCommit[];
  closes(issue: IssueLocation): readonly LocalCommit[];
}
