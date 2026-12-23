import type { IssueReference } from "#foundation/references";

/**
 * A commit naming issues, with those it closes and those it advances.
 */
export interface IssueCommit {
  readonly hash: string;
  readonly subject: string;
  /**
   * The author date, in ISO 8601.
   */
  readonly authored: string;
  readonly closes: readonly IssueReference[];
  readonly towards: readonly IssueReference[];
  readonly pushed: boolean;
}
