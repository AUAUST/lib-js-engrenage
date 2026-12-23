import type { IssueCommit } from "#tools/github/issues/host";

/**
 * A commit of the checkout of `repository`.
 */
export interface LocalCommit extends IssueCommit {
  readonly repository: string;
}
