import { cacheAsync } from "@auaust/toolkit/function";
import { trim } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

const hashEmptyTree = cacheAsync(async (root: Directory): Promise<string> => {
  const tree = await runGit(root, ["hash-object", "-t", "tree", "--stdin"], {
    input: "",
  });

  return trim(tree);
});

/**
 * The tree-ish the worktree's changes are read against: the `head` commit, or
 * the empty tree before the repository's first commit.
 *
 * @throws {Error} When git fails.
 */
export async function resolveDiffBase(
  root: Directory,
  head: string | undefined,
): Promise<string> {
  return head ?? hashEmptyTree(root);
}
