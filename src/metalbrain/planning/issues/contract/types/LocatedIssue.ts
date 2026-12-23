import type { GithubIssue } from "#metalbrain/planning/issues/contract/types/GithubIssue.ts";

export interface LocatedIssue extends GithubIssue {
  readonly repository: string;
}
