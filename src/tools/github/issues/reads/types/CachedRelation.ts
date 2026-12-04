import type { IssueLocation } from "#tools/github/issues/contract";

export interface CachedRelation extends IssueLocation {
  readonly state: "open" | "closed";
  readonly title: string;
}
