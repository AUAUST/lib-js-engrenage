import type { IssueLocation } from "#tools/github/issues/contract/index";

export interface CommentWrite {
  readonly location: IssueLocation;
  readonly id: number;
  readonly edited: boolean;
}
