import type { IssueFinding } from "#tools/github/issues/contract/types/IssueFinding.ts";
import type { LocalCommit } from "#tools/github/issues/contract/types/LocalCommit.ts";
import type { RelatedIssue } from "#tools/github/issues/contract/types/RelatedIssue.ts";

export interface IssueCheck {
  readonly repository: string;
  readonly findings: readonly IssueFinding[];
  readonly subIssues: readonly RelatedIssue[];
  readonly blockedBy: readonly RelatedIssue[];
  readonly towards: readonly LocalCommit[];
}
