import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listScopeConfigs } from "#project/workspaces";
import { planBarrels } from "#tools/typescript/operations/planBarrels.ts";
import type { ConfigResolver } from "#project/config";
import type { BarrelPlan } from "#tools/typescript/types";

/**
 * The barrels of every scope, each planned from its scope's walk.
 */
export async function planScopeBarrels(
  config: ConfigResolver,
): Promise<readonly BarrelPlan[]> {
  const configs = await listScopeConfigs(config);

  const plans = await awaitAll(
    map(configs, async (scoped) => {
      return planBarrels(scoped, await scoped.resolve("structure"));
    }),
  );

  return flat(plans);
}
