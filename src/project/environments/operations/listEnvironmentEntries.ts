import { freeze } from "@auaust/toolkit/object";

import type { ConfigResolver } from "#project/config/index.ts";
import type { ContributedEnvironmentEntry } from "#project/environments/types/ContributedEnvironmentEntry.ts";

export async function listEnvironmentEntries(
  config: ConfigResolver,
): Promise<readonly ContributedEnvironmentEntry[]> {
  const environments = await config.context.registry.contributions(
    "environments",
    config,
  );

  return freeze(environments.map(({ entry }) => freeze({ entry })));
}
