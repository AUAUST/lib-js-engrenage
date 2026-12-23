import { readHead } from "#tools/git/operations/readHead.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

/**
 * The tree-ish the worktree's changes are read against: `HEAD`, or the empty
 * tree before the repository's first commit.
 *
 * @throws {Error} When git fails.
 */
export async function resolveDiffBase(root: Directory): Promise<string> {
  if ((await readHead(root)) !== undefined) {
    return "HEAD";
  }

  const tree = await runGit(root, ["hash-object", "-t", "tree", "--stdin"], {
    input: "",
  });

  return tree.trim();
}
