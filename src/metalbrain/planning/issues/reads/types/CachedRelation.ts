import type { IssueLocation } from "#metalbrain/planning/issues/contract";

export interface CachedRelation extends IssueLocation {
  readonly state: "open" | "closed";
  readonly title: string;
}
