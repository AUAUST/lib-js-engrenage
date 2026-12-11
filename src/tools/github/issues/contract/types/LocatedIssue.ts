import type { GithubIssue } from "#tools/github/issues/contract/types/GithubIssue.ts";

export interface LocatedIssue extends GithubIssue {
  readonly repository: string;
}
