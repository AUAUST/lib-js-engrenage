import { listChangedFiles } from "#tools/git/operations/listChangedFiles.ts";
import { listUnstagedFiles } from "#tools/git/operations/listUnstagedFiles.ts";
import type { Directory } from "#types/Directory.ts";
import type { Files } from "#types/Files.ts";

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
