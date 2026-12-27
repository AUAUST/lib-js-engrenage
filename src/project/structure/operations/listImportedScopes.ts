import {
  filter,
  flat,
  flatMap,
  map,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listImportableEnvironments } from "#project/structure/operations/listImportableEnvironments.ts";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

/**
 * Lists the scopes, other than the one `config` resolves, registering an
 * environment that one of its active environment instances may import.
 */
export async function listImportedScopes(
  config: ConfigResolver,
): Promise<readonly Directory[]> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  const { scopeDir } = config.context;

  const own = filter(environments.instances, ({ scope, active }) => {
    return active && scope === scopeDir;
  });

  const importable = await awaitAll(
    map(own, ({ environment }) => {
      return listImportableEnvironments(config, environment);
    }),
  );

  return toDeduplicated(
    flatMap(flat(importable), ({ scope }) => {
      return scope === scopeDir ? [] : [scope];
    }),
  );
}
