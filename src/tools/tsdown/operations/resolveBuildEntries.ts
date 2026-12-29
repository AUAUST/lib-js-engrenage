import { map } from "@auaust/toolkit/array";

import { noRoles } from "#batiment/roles/constants";
import { resolveEntriesRuntime } from "#project/environments";
import { resolveCommandEntries } from "#tools/tsdown/operations/resolveCommandEntries.ts";
import { resolveSourceEntries } from "#tools/tsdown/operations/resolveSourceEntries.ts";
import { resolveDataExports } from "#tools/tsdown/utils/resolveDataExports.ts";
import type { LoadedConfig } from "#project/config";

/**
 * What the build gives the package: its source entries with the runtime they
 * target, its commands, and the exports of its data files.
 *
 * @throws {Error} Entries conflict or resolve to no file.
 */
export async function resolveBuildEntries(config: LoadedConfig) {
  const sourceEntries = await resolveSourceEntries({
    packageJson: await config.resolve("packageJson"),
    root: config.context.root,
    exposed: await config.resolve("src.exports"),
    tsconfig: await config.resolve("tsconfig"),
  });

  const runtime = await resolveEntriesRuntime(
    config,
    map(sourceEntries, ({ path }) => path),
  );

  const roles = await config.resolve("environmentRoles");

  const bins = await resolveCommandEntries({
    bin: await config.resolve("bin"),
    roles: roles.bin ?? noRoles,
    filesystem: config.context.filesystem,
  });

  const customExports = resolveDataExports(
    { data: await config.resolve("data") },
    sourceEntries,
  );

  return {
    sourceEntries,
    bins,
    runtime,
    customExports,
  };
}
