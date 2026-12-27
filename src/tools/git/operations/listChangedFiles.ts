import { toArray } from "@auaust/toolkit/array";
import { concat, unique } from "@auaust/toolkit/iterable";

import { resolveDiffBase } from "#tools/git/operations/resolveDiffBase.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { ChangeMode } from "#tools/git/types";
import type { Directory, Files } from "#types";

const diffArguments = [
  "--name-only",
  "--relative",
  "--diff-filter=ACMR",
  "-z",
] as const;

function splitPaths(output: string): Files {
  return output.split("\0").filter((path) => path !== "");
}

/**
 * The files `mode`'s changes add or modify over the `head` commit, `undefined`
 * before the first one, relative to `root`.
 *
 * @throws {Error} When git fails.
 */
export async function listChangedFiles(
  root: Directory,
  mode: ChangeMode,
  head: string | undefined,
): Promise<Files> {
  if (mode === "staged") {
    return splitPaths(
      await runGit(root, ["diff", "--cached", ...diffArguments]),
    );
  }

  const base = await resolveDiffBase(root, head);

  const [tracked, untracked] = await Promise.all([
    runGit(root, ["diff", base, ...diffArguments]),
    runGit(root, ["ls-files", "--others", "--exclude-standard", "-z"]),
  ]);

  return toArray(unique(concat(splitPaths(tracked), splitPaths(untracked))));
}
