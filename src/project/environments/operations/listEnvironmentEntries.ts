import { map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import type { ConfigResolver } from "#project/config";
import type { ContributedEnvironmentEntry } from "#project/environments/types";

export async function listEnvironmentEntries(
  config: ConfigResolver,
): Promise<readonly ContributedEnvironmentEntry[]> {
  const environments = await config.context.registry.contributions(
    "environments",
    config,
  );

  return freeze(map(environments, ({ entry }) => freeze({ entry })));
}
