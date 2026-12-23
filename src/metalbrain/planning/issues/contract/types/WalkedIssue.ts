import type { IssueFinding } from "#metalbrain/planning/issues/contract/types/IssueFinding.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { LocalCommit } from "#metalbrain/planning/issues/contract/types/LocalCommit.ts";

export interface WalkedIssue extends IssueLocation {
  readonly depth: number;
  readonly type: string | undefined;
  readonly state: "open" | "closed";
  readonly closedBy?: LocalCommit | undefined;
  readonly blockers: readonly string[];
  readonly findings: readonly IssueFinding[];
  readonly openSections: readonly string[];
  readonly modelSections: readonly string[];
  readonly towards: readonly LocalCommit[];
  readonly closes: readonly LocalCommit[];
}
