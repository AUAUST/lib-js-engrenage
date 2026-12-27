import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listScopeConfigs } from "#project/workspaces";
import type { ConfigResolver } from "#project/config";
import type { ResolvedGenerator } from "#project/generators/types";

/**
 * The generators of every scope of the project, scope by scope, each in
 * declaration order.
 */
export async function listGenerators(
  config: ConfigResolver,
): Promise<readonly ResolvedGenerator[]> {
  const scopes = await listScopeConfigs(config);

  const generators = await awaitAll(
    map(scopes, (scope) => scope.resolve("generators")),
  );

  return flat(generators);
}
