import { filter } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { resolveDiffBase } from "#tools/git/operations/resolveDiffBase.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { ChangeMode } from "#tools/git/types";
import type { Directory, Files } from "#types";

/**
 * The files `mode`'s changes delete or rename away over the `head` commit,
 * `undefined` before the first one, under their paths there relative to `root`.
 *
 * @throws {Error} When git fails.
 */
export async function listRemovedFiles(
  root: Directory,
  mode: ChangeMode,
  head: string | undefined,
): Promise<Files> {
  const output = await runGit(root, [
    "diff",
    ...(mode === "staged" ? ["--cached"] : [await resolveDiffBase(root, head)]),
    "--name-only",
    "--relative",
    "--no-renames",
    "--diff-filter=D",
    "-z",
  ]);

  return filter(split(output, "\0"), (path) => path !== "");
}
