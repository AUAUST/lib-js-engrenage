import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listScopeConfigs } from "#project/workspaces/operations/listScopeConfigs.ts";
import type { ConfigResolver } from "#project/config";
import type { Directory, PackageName } from "#types";

/**
 * The package name of each scope of the project having one, by scope directory.
 */
export async function readScopeNames(
  config: ConfigResolver,
): Promise<ReadonlyMap<Directory, PackageName>> {
  const configs = await listScopeConfigs(config);

  const names = await awaitAll(
    map(configs, async (scoped) => {
      return [scoped.context.scopeDir, await scoped.resolve("name")] as const;
    }),
  );

  return new Map(
    flatMap(names, ([dir, name]) => {
      return name === undefined ? [] : [[dir, name] as const];
    }),
  );
}
