import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { Extension, LoadedConfig } from "#project/config";

export async function listActiveExtensions(
  config: LoadedConfig,
): Promise<readonly Extension[]> {
  const { extensions } = config.context.registry;

  const active = await awaitAll(
    map(extensions, ({ name }) => {
      return config.context.registry.isActive(name, config);
    }),
  );

  return filter(extensions, (_, index) => active[index]);
}
