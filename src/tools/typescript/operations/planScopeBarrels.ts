import { listScopeConfigs } from "#project/workspaces/index.ts";
import { planBarrels } from "#tools/typescript/operations/planBarrels.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { BarrelPlan } from "#tools/typescript/types/BarrelPlan.ts";

/**
 * The barrels of every scope, each planned from its scope's walk.
 */
export async function planScopeBarrels(
  config: ConfigResolver,
): Promise<readonly BarrelPlan[]> {
  const configs = await listScopeConfigs(config);

  const plans = await Promise.all(
    configs.map(async (scoped) => {
      return planBarrels(scoped, await scoped.resolve("structure"));
    }),
  );

  return plans.flat();
}
