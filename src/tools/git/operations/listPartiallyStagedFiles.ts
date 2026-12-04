import { listChangedFiles } from "#tools/git/operations/listChangedFiles.ts";
import { listUnstagedFiles } from "#tools/git/operations/listUnstagedFiles.ts";
import type { Directory, Files } from "#types";

export async function listPartiallyStagedFiles(
  root: Directory,
): Promise<Files> {
  const [staged, unstaged] = await Promise.all([
    listChangedFiles(root, "staged"),
    listUnstagedFiles(root),
  ]);

  const modified = new Set(unstaged);

  return staged.filter((file) => modified.has(file));
}
