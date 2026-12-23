import type { IssueLocation } from "#metalbrain/planning/issues/contract";

export interface CommentWrite {
  readonly location: IssueLocation;
  readonly id: number;
  readonly edited: boolean;
}
