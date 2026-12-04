import type { IssueCommit } from "#tools/git/index.ts";
import type { IssueFinding } from "#tools/github/issues/contract/types/IssueFinding.ts";
import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";

export interface WalkedIssue extends IssueLocation {
  readonly depth: number;
  readonly type: string | undefined;
  readonly state: "open" | "closed";
  readonly closedBy?: IssueCommit | undefined;
  readonly blockers: readonly string[];
  readonly findings: readonly IssueFinding[];
  readonly openSections: readonly string[];
  readonly modelSections: readonly string[];
  readonly towards: readonly IssueCommit[];
  readonly closes: readonly IssueCommit[];
}
