import { map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { rootScope } from "#batiment/scopes/constants";
import { buildScript } from "#project/package/constants";
import { listScopeConfigs } from "#project/workspaces";
import type { LoadedConfig } from "#project/config";

/**
 * Runs the `build` script of each workspace stating one, the root's aside;
 * `undefined` where none does, which pnpm would fail on.
 */
export async function resolveWorkspacesBuildCall(
  config: LoadedConfig,
): Promise<string | undefined> {
  const scopes = await listScopeConfigs(config);

  const built = await awaitAll(
    map(scopes, async ({ context, resolve }) => {
      if (context.scopeDir === rootScope) {
        return false;
      }

      const { optional } = await resolve("packageJson");

      return optional.scripts?.[buildScript] !== undefined;
    }),
  );

  return some(built, (builds) => builds)
    ? `pnpm --recursive run ${buildScript}`
    : undefined;
}
