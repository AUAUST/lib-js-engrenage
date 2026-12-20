import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";
import type { IssueShapeAudience } from "#tools/github/issues/contract/types/IssueShapeAudience.ts";
import type { IssueTree } from "#tools/github/issues/contract/types/IssueTree.ts";

export interface BatchCandidate {
  readonly location: IssueLocation;
  readonly closed: boolean;
  readonly audience: IssueShapeAudience | undefined;
  readonly readyOnceUnblocked: boolean;
  readonly remainder: boolean;
  readonly openBlockers: readonly IssueLocation[];
  readonly later: readonly IssueTree[];
}
