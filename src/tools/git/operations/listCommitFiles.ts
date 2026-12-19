import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Files } from "#types";

/**
 * The files `commit` changes, deleted ones and both paths of renamed ones
 * included, relative to `root`.
 *
 * @throws {Error} When git fails.
 */
export async function listCommitFiles(
  root: Directory,
  commit: string,
): Promise<Files> {
  const output = await runGit(root, [
    "diff-tree",
    "-r",
    "--root",
    "--no-commit-id",
    "--name-only",
    "--relative",
    "--no-renames",
    "-z",
    commit,
  ]);

  return output.split("\0").filter((path) => path !== "");
}
