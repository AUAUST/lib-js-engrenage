import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Files } from "#types";

/**
 * The files under `root` Git tracks or leaves untracked without ignoring them,
 * relative to `root`.
 *
 * @throws When `root` lies in no Git repository.
 */
export async function listUnignoredFiles(root: Directory): Promise<Files> {
  const output = await runGit(root, [
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "-z",
  ]);

  return output.split("\0").filter((file) => file !== "");
}
