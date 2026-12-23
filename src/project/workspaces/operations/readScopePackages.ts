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
  ] = await Promise.all([readScopeNames(config), listScopeConfigs(config)]);

  return Promise.all(
    configs.map(async (scoped) => {
      const scope = scoped.context.scopeDir;

      const [{ published }, { optional }] = await Promise.all([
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
