import type { IssueReference } from "#foundation/references";

export interface IssueCommit {
  readonly hash: string;
  readonly subject: string;
  readonly closes: readonly IssueReference[];
  readonly towards: readonly IssueReference[];
  readonly pushed: boolean;
}
