import type { IssueLocation } from "#tools/github/issues/contract";

export interface CommentWrite {
  readonly location: IssueLocation;
  readonly id: number;
  readonly edited: boolean;
}
