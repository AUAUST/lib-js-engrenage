import { cacheAsync } from "@auaust/toolkit/function";
import type { ProjectSource } from "@auaust/metalbrain/commands";

import { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";
import { refuseMovedOptions } from "#tools/metalbrain/operations/refuseMovedOptions.ts";
import type { LoadedConfig } from "#project/config";

async function buildSource(config: LoadedConfig): Promise<ProjectSource> {
  await refuseMovedOptions(config);

  return loadDeclaredSource(config);
}

/**
 * What syncing `config`'s project reads, over the files it staged, from
 * metalbrain's own config.
 *
 * @throws {Error} The project lacks metalbrain's package or config, or states
 * one of its options in engrenage's.
 */
export const loadSyncSource = cacheAsync(buildSource);
