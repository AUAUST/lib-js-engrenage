import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";
import type { IssueShapeAudience } from "#tools/github/issues/contract/types/IssueShapeAudience.ts";

export interface ReadyIssue extends IssueLocation {
  readonly audience: IssueShapeAudience;
  readonly remainder: boolean;
  readonly followers: readonly IssueLocation[];
}
