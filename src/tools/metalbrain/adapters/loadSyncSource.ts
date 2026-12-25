import { cacheAsync } from "@auaust/toolkit/function";

import { loadHostedSource, type ProjectSource } from "#metalbrain/commands";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { LoadedConfig } from "#project/config";

async function buildSource(config: LoadedConfig): Promise<ProjectSource> {
  const { root, reporter, filesystem } = config.context;

  const hosted = await loadHostedSource(root, {
    reporter,
    filesystem,
  });

  return hosted ?? createProjectSource(config);
}

/**
 * What syncing the agent files of `config`'s project reads: metalbrain's
 * own config where the project has one, else `config`, both over the files
 * `config` staged.
 */
export const loadSyncSource = cacheAsync(buildSource);
