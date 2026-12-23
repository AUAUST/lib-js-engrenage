import { resolveDiffBase } from "#tools/git/operations/resolveDiffBase.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { ChangeMode } from "#tools/git/types";
import type { Directory, Files } from "#types";

/**
 * The files `mode`'s changes delete or rename away, under their `HEAD` paths
 * relative to `root`.
 *
 * @throws {Error} When git fails.
 */
export async function listRemovedFiles(
  root: Directory,
  mode: ChangeMode,
): Promise<Files> {
  const output = await runGit(root, [
    "diff",
    ...(mode === "staged" ? ["--cached"] : [await resolveDiffBase(root)]),
    "--name-only",
    "--relative",
    "--no-renames",
    "--diff-filter=D",
    "-z",
  ]);

  return output.split("\0").filter((path) => path !== "");
}
