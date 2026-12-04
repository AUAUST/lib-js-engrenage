import type { IssueCommit } from "#tools/git";
import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";

export interface RelatedIssue extends IssueLocation {
  readonly state: "open" | "closed";
  readonly closedBy?: IssueCommit | undefined;
}
