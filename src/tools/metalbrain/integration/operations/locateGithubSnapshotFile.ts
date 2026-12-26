import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import { readManifestRepository } from "#tools/github";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps its GitHub snapshot, for a project whose
 * `package.json` names a GitHub repository, whether metalbrain's config turns
 * planning off or not.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function locateGithubSnapshotFile(
  root: Directory,
): Promise<FileLocation | undefined> {
  if ((await readManifestRepository(root)) === undefined) {
    return;
  }

  const { locateGithubSnapshot } = await loadMetalbrain(root, "planning");

  return {
    file: locateGithubSnapshot({ stateDirectory: metalbrainStateDirectory }),
  };
}
