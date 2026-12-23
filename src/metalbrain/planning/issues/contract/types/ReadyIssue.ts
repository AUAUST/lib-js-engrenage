import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { IssueShapeAudience } from "#metalbrain/planning/issues/contract/types/IssueShapeAudience.ts";

export interface ReadyIssue extends IssueLocation {
  readonly audience: IssueShapeAudience;
  readonly remainder: boolean;
  readonly followers: readonly IssueLocation[];
}
