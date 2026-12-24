import type { IssueCommit } from "#metalbrain/planning/issues/host/types";
import type { Directory, File } from "#types";

/**
 * The reads answered from the Git checkout holding `root`.
 */
export interface GitReader {
  /**
   * Whether a Git repository holds `root`.
   */
  isCheckout(root: Directory): Promise<boolean>;
  /**
   * The URL of the `origin` remote; `undefined` without one.
   */
  readOriginUrl(root: Directory): Promise<string | undefined>;
  /**
   * The current GitHub repository of `root`, as `owner/repo`: the one the host
   * states, otherwise the one `origin` names; `undefined` without either.
   */
  readRepository(root: Directory): Promise<string | undefined>;
  /**
   * The hash of the commit `revision` names; `undefined` when it names none.
   */
  readCommit(root: Directory, revision: string): Promise<string | undefined>;
  /**
   * The commits up to `revision` naming issues, newest first.
   */
  listIssueCommits(
    root: Directory,
    revision: string,
  ): Promise<readonly IssueCommit[]>;
  /**
   * The unified diff from the file on disk to `content`, empty when they match.
   */
  diffContent(root: Directory, file: File, content: string): Promise<string>;
}
