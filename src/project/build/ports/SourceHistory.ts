import type { Directory, Files } from "#types";

/**
 * The version history of a project's sources, telling which commit a build
 * ran at and which sources changed since; paths are relative to `root`,
 * which bounds them.
 */
export interface SourceHistory {
  /**
   * The commit checked out at `root`; `undefined` outside a repository or
   * before its first commit.
   */
  readHead(root: Directory): Promise<string | undefined>;
  /**
   * The files under `root` whose working tree differs from the commit checked
   * out, untracked files included.
   */
  listUncommitted(root: Directory): Promise<Files>;
  /**
   * The files under `root` that differ between the commits `from` and `to`;
   * `undefined` when either names no commit.
   */
  listCommittedChanges(
    root: Directory,
    from: string,
    to: string,
  ): Promise<Files | undefined>;
}
