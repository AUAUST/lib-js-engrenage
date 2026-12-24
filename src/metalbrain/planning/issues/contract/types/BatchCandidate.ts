import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { IssueShapeAudience } from "#metalbrain/planning/issues/contract/types/IssueShapeAudience.ts";
import type { IssueTree } from "#metalbrain/planning/issues/contract/types/IssueTree.ts";

export interface BatchCandidate {
  readonly location: IssueLocation;
  readonly title: string;
  readonly closed: boolean;
  readonly audience: IssueShapeAudience | undefined;
  readonly readyOnceUnblocked: boolean;
  readonly remainder: boolean;
  readonly openBlockers: readonly IssueLocation[];
  readonly later: readonly IssueTree[];
}
