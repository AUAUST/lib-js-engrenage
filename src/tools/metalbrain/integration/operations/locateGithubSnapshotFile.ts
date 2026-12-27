import { awaitAll } from "@auaust/toolkit/async";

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

  const [
    { locateGithubSnapshot },
    { metalbrainStateDirectory },
  ] = await awaitAll([
    loadMetalbrain(root, "planning"),
    loadMetalbrain(root, "workspace/constants"),
  ]);

  return {
    file: locateGithubSnapshot({ stateDirectory: metalbrainStateDirectory }),
  };
}
