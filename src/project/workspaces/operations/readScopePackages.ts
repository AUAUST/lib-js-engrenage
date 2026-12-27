import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze } from "@auaust/toolkit/object";

import { listScopeConfigs } from "#project/workspaces/operations/listScopeConfigs.ts";
import { readScopeNames } from "#project/workspaces/operations/readScopeNames.ts";
import { listNamedScopes } from "#project/workspaces/utils/listNamedScopes.ts";
import type { ScopePackage } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";

/**
 * The package facts of each scope of the project, the root's included.
 */
export async function readScopePackages(
  config: ConfigResolver,
): Promise<readonly ScopePackage[]> {
  const [
    names,
    configs,
  ] = await awaitAll([readScopeNames(config), listScopeConfigs(config)]);

  return awaitAll(
    map(configs, async (scoped) => {
      const scope = scoped.context.scopeDir;

      const [{ published }, { optional }] = await awaitAll([
        scoped.resolve("traits"),
        scoped.resolve("packageJson"),
      ]);

      return freeze({
        scope,
        published,
        dependencies: listNamedScopes(names, scope, optional.dependencies),
        installed: listNamedScopes(
          names,
          scope,
          optional.installedDependencies,
        ),
      });
    }),
  );
}
