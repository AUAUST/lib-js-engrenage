import type { GithubIssue } from "#tools/github/issues/contract/types/GithubIssue.ts";

export interface IssueTree {
  readonly repository: string;
  readonly issue: GithubIssue;
  readonly subIssues: readonly IssueTree[];
}
