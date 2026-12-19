import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";
import type { LocalCommit } from "#tools/github/issues/contract/types/LocalCommit.ts";

export interface RelatedIssue extends IssueLocation {
  readonly state: "open" | "closed";
  readonly closedBy?: LocalCommit | undefined;
}
