import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { LocalCommit } from "#metalbrain/planning/issues/contract/types/LocalCommit.ts";

export interface RelatedIssue extends IssueLocation {
  readonly state: "open" | "closed";
  readonly closedBy?: LocalCommit | undefined;
}
