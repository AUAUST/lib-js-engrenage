import { filter } from "@auaust/toolkit/array";

import { listUnstagedFiles } from "#tools/git/operations/listUnstagedFiles.ts";
import type { Directory, Files } from "#types";

/**
 * Those of `files` whose working tree content differs from the index.
 *
 * @throws {Error} When git fails.
 */
export async function listPartiallyStagedFiles(
  root: Directory,
  files: Files,
): Promise<Files> {
  const modified = new Set(await listUnstagedFiles(root));

  return filter(files, (file) => modified.has(file));
}
