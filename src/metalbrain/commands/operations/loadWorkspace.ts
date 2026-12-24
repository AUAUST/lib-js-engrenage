import { cache } from "@auaust/toolkit/function";

import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { Workspace } from "#metalbrain/workspace";

async function buildWorkspace(source: ProjectSource): Promise<Workspace> {
  const { root, filesystem } = source;

  const { preferred = [] } = await source.loadAgents();

  return {
    root,
    filesystem,
    stateDirectory: metalbrainStateDirectory,
    agents: preferred,
  };
}

/**
 * The workspace metalbrain works in, built once per source out of its root, its
 * filesystem and the agents `agents.preferred` lists.
 */
export const loadWorkspace = cache(buildWorkspace);
