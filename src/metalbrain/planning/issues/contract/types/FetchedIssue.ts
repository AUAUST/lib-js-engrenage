import type { LinkedIssue } from "#metalbrain/planning/issues/api";
import type { GithubIssue } from "#metalbrain/planning/issues/contract/types/GithubIssue.ts";

export interface FetchedIssue extends GithubIssue {
  readonly id: number;
  readonly nodeId: string;
  readonly labels: readonly string[];
  readonly fields: Readonly<
    Record<string, string | number | readonly string[]>
  >;
  readonly stateReason: string | undefined;
  readonly subIssues: readonly LinkedIssue[];
  readonly blockedBy: readonly LinkedIssue[];
}
