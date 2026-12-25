import { cacheAsync } from "@auaust/toolkit/function";

import { metalbrain } from "#constants";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { refuseCopyReferences } from "#tools/metalbrain/operations/refuseCopyReferences.ts";
import { refuseMovedOptions } from "#tools/metalbrain/operations/refuseMovedOptions.ts";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { ProjectSource } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

async function buildSource(config: LoadedConfig): Promise<ProjectSource> {
  const { root, reporter, filesystem } = config.context;

  const { loadHostedSource } = await loadMetalbrain(root, "commands");

  const swapped = await declaresMetalbrain(root);

  if (swapped) {
    await refuseMovedOptions(config);
  }

  const hosted = await loadHostedSource(root, {
    reporter,
    filesystem,
  });

  if (!swapped) {
    return hosted ?? createProjectSource(config);
  }

  if (hosted === undefined) {
    throw new Error(
      `${root} declares ${metalbrain} but holds no .config/metalbrain.ts: create it, exporting what \`defineMetalbrainConfig\` of @auaust/engrenage/metalbrain returns`,
    );
  }

  await refuseCopyReferences(root, hosted);

  return hosted;
}

/**
 * What syncing `config`'s project reads, over the files it staged: metalbrain's
 * own config where there is one, else `config`.
 *
 * @throws {Error} The project declares metalbrain's package without the
 * rest of its move.
 */
export const loadSyncSource = cacheAsync(buildSource);
