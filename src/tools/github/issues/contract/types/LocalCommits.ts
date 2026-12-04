import type { IssueCommit } from "#tools/git/index.ts";
import type { IssueCheckout } from "#tools/github/issues/contract/types/IssueCheckout.ts";
import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";

export interface LocalCommits {
  readonly checkouts: readonly IssueCheckout[];
  closedBy(issue: IssueLocation): IssueCommit | undefined;
  towards(issue: IssueLocation): readonly IssueCommit[];
  closes(issue: IssueLocation): readonly IssueCommit[];
}
