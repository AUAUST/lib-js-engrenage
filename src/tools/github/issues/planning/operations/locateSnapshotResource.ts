import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import { locateGithubSnapshot } from "#tools/github/issues/api";
import type { FileLocation } from "#project/config";

/**
 * Where engrenage's `state.github` resource sits, without loading the workspace,
 * whose agents init may not have settled yet.
 */
export function locateSnapshotResource(): FileLocation {
  return {
    file: locateGithubSnapshot({ stateDirectory: metalbrainStateDirectory }),
  };
}
