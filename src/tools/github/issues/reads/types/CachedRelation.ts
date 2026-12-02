import type { IssueLocation } from "#tools/github/issues/contract/index";

export interface CachedRelation extends IssueLocation {
  readonly state: "open" | "closed";
  readonly title: string;
}
