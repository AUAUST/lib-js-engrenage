import { readManifestRepository } from "#tools/github";
import { locateMetalbrainFile } from "#tools/metalbrain/integration/operations/locateMetalbrainFile.ts";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps its GitHub snapshot; nowhere unless the `package.json`
 * in `root` names a GitHub repository.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function locateGithubSnapshot(
  root: Directory,
): Promise<FileLocation | undefined> {
  const repository = await readManifestRepository(root);

  return repository === undefined
    ? undefined
    : locateMetalbrainFile(root, "github-snapshot");
}
