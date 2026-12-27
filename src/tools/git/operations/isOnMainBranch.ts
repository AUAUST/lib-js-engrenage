import { trim } from "@auaust/toolkit/string";

import { findMainBranch } from "#tools/git/operations/findMainBranch.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

/**
 * Whether `root` has the main branch checked out; also true on any branch of a
 * repository whose main branch cannot be told, and false on a detached `HEAD`.
 *
 * @throws {Error} When git fails.
 */
export async function isOnMainBranch(root: Directory): Promise<boolean> {
  const output = await runGit(root, ["branch", "--show-current"]);

  const current = trim(output);

  if (current === "") {
    return false;
  }

  const main = await findMainBranch(root);

  return main === undefined || main === current;
}
