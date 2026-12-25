import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where engrenage's `state.github` resource sits, without loading the workspace,
 * whose agents init may not have settled yet.
 */
export async function locateSnapshotResource(
  root: Directory,
): Promise<FileLocation> {
  const { locateGithubSnapshot } = await loadMetalbrain(root, "planning");

  return {
    file: locateGithubSnapshot({ stateDirectory: metalbrainStateDirectory }),
  };
}
