import { flatMap, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import type { LoadedConfig } from "#project/config/index.ts";
import type { SyncOption } from "#project/sync/types/SyncOption.ts";

export async function listSyncOptions(config: LoadedConfig): Promise<{
  targets: readonly string[];
  options: readonly SyncOption[];
}> {
  const contributions = await config.context.registry.contributions(
    "sync.targets",
    config,
  );

  const targets = map(contributions, ({ entry }) => entry.name);

  const options = flatMap(
    contributions,
    ({ entry: { name, flags = {} } }) => {
      return map(entries(flags), ([flag, description]): SyncOption => {
        return {
          target: name,
          flag,
          name: `${name}-${flag}`,
          description,
        };
      });
    },
  );

  return {
    targets,
    options,
  };
}
