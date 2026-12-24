import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { IssueShapeAudience } from "#metalbrain/planning/issues/contract/types/IssueShapeAudience.ts";

export interface BriefedIssue extends IssueLocation {
  readonly title: string;
  readonly audience: IssueShapeAudience;
}
