import { cacheAsync } from "@auaust/toolkit/function";

import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";
import { refuseCopyReferences } from "#tools/metalbrain/operations/refuseCopyReferences.ts";
import { refuseMovedOptions } from "#tools/metalbrain/operations/refuseMovedOptions.ts";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { ProjectSource } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

async function buildSource(config: LoadedConfig): Promise<ProjectSource> {
  const { root, reporter, filesystem } = config.context;

  const { loadHostedSource } = await loadMetalbrain(root, "commands");

  if (!(await declaresMetalbrain(root))) {
    const hosted = await loadHostedSource(root, { reporter, filesystem });

    return hosted ?? createProjectSource(config);
  }

  await refuseMovedOptions(config);

  const declared = await loadDeclaredSource(config);

  await refuseCopyReferences(root, declared);

  return declared;
}

/**
 * What syncing `config`'s project reads, over the files it staged: metalbrain's
 * own config where there is one, else `config`.
 *
 * @throws {Error} The project declares metalbrain's package without the
 * rest of its move.
 */
export const loadSyncSource = cacheAsync(buildSource);
