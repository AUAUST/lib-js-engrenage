import type { IssueCommit } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

export interface IssueCheckout {
  readonly repository: string;
  readonly root: Directory;
  readonly ref: string;
  /**
   * The commits up to `ref` naming issues.
   */
  listCommits(): Promise<readonly IssueCommit[]>;
}
