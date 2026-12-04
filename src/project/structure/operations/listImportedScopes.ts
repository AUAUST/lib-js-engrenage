import { map, toDeduplicated } from "@auaust/toolkit/array";

import { listImportableEnvironments } from "#project/structure/operations/listImportableEnvironments.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { Directory } from "#types/Directory.ts";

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

  const own = environments.instances.filter(({ scope, active }) => {
    return active && scope === scopeDir;
  });

  const importable = await Promise.all(
    map(own, ({ environment }) => {
      return listImportableEnvironments(config, environment);
    }),
  );

  return toDeduplicated(
    importable.flat().flatMap(({ scope }) => {
      return scope === scopeDir ? [] : [scope];
    }),
  );
}
