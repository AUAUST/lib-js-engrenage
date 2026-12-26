import type { HookGuards } from "@auaust/metalbrain/claude";

import { loadLazy } from "#foundation/modules";
import { loadValidatedConfig } from "#project/config";

/**
 * Why an agent run may not stop yet: the first reason an `agents.stopChecks`
 * entry of the project holding `directory` gives.
 */
export const checkStop: NonNullable<HookGuards["checkStop"]> = async (
  directory,
  run,
) => {
  const config = await loadValidatedConfig(directory);

  const checks = await config.context.registry.contributions(
    "agents.stopChecks",
    config,
  );

  for (const { entry } of checks) {
    const check = await loadLazy(entry);

    const reason = await check(config, run);

    if (reason !== undefined) {
      return reason;
    }
  }
};
