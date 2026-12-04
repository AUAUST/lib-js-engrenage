import { freeze } from "@auaust/toolkit/object";

import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
import { listEnvironmentEntries } from "#project/environments/operations/listEnvironmentEntries.ts";
import { readEnvironment } from "#project/environments/operations/readEnvironment.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ContributedEnvironment } from "#project/environments/types/ContributedEnvironment.ts";

export async function readEnvironments(
  config: ConfigResolver,
): Promise<readonly ContributedEnvironment[]> {
  const entries = await listEnvironmentEntries(config);

  return freeze(
    await Promise.all(
      entries.map(async (contributed) => {
        const { name } = contributed.entry;

        const [environment, { kind: namespace }] = await Promise.all([
          readEnvironment(config, name),
          discoverDeclaredEnvironment(config, name),
        ]);

        return freeze({
          ...contributed,
          environment,
          namespace,
        });
      }),
    ),
  );
}
