import { filter } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { readObject } from "#tools/git/operations/readObject.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Files } from "#types";

/**
 * The files differing between the trees `before` and `after`, relative to
 * `root`; `undefined` when git no longer holds `before`, as it prunes trees
 * no commit reaches.
 *
 * @throws {Error} When git fails.
 */
export async function listTreeChanges(
  root: Directory,
  before: string,
  after: string,
): Promise<Files | undefined> {
  if ((await readObject(root, before, "tree")) === undefined) {
    return;
  }

  const output = await runGit(root, [
    "diff-tree",
    "-r",
    "--name-only",
    "--relative",
    "--no-renames",
    "-z",
    before,
    after,
  ]);

  return filter(split(output, "\0"), (path) => path !== "");
}
