import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { values } from "@auaust/toolkit/object";

import type { ConfigResolver, LoadedConfig } from "#project/config";

/**
 * The config of each scope of the project: the root config for `.`, else the
 * workspace's child resolver.
 */
export async function listScopeConfigs(
  config: ConfigResolver,
): Promise<readonly LoadedConfig[]> {
  const { scopes } = await config.resolve("scopes");

  return awaitAll(
    map(values(scopes), ({ dir }) => {
      return config.context.scope(dir);
    }),
  );
}
