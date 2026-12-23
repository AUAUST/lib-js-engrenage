import type { IssueCommit } from "#metalbrain/planning/issues/host";

/**
 * A commit of the checkout of `repository`.
 */
export interface LocalCommit extends IssueCommit {
  readonly repository: string;
}
