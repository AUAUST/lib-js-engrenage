import { filter } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Files } from "#types";

/**
 * The tracked files whose working tree content differs from the index, paths
 * relative to `root`.
 *
 * @throws {Error} When git fails.
 */
export async function listUnstagedFiles(root: Directory): Promise<Files> {
  const output = await runGit(root, [
    "diff",
    "--name-only",
    "--relative",
    "-z",
  ]);

  return filter(split(output, "\0"), (path) => path !== "");
}
