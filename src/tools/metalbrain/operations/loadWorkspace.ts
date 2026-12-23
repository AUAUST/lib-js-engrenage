import { cache } from "@auaust/toolkit/function";

import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import type { Workspace } from "#metalbrain/workspace";
import type { LoadedConfig } from "#project/config";

async function buildWorkspace(config: LoadedConfig): Promise<Workspace> {
  const { root, filesystem } = config.context;

  const { preferred = [] } = await config.resolve("agents");

  return {
    root,
    filesystem,
    stateDirectory: metalbrainStateDirectory,
    agents: preferred,
  };
}

/**
 * The workspace metalbrain works in, built once per loaded config out of its
 * root, its filesystem and the agents `agents.preferred` lists.
 */
export const loadWorkspace = cache(buildWorkspace);
