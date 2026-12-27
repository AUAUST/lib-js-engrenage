import { trim } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

/**
 * Writes the index as a tree object and returns its hash.
 *
 * @throws {Error} When git fails.
 */
export async function writeIndexTree(
  root: Directory,
  env?: Record<string, string>,
): Promise<string> {
  const output = await runGit(root, ["write-tree"], { env });

  return trim(output);
}
