import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze } from "@auaust/toolkit/object";

import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
import { listEnvironmentEntries } from "#project/environments/operations/listEnvironmentEntries.ts";
import { readEnvironment } from "#project/environments/operations/readEnvironment.ts";
import type { ConfigResolver } from "#project/config";
import type { ContributedEnvironment } from "#project/environments/types";

export async function readEnvironments(
  config: ConfigResolver,
): Promise<readonly ContributedEnvironment[]> {
  const entries = await listEnvironmentEntries(config);

  return freeze(
    await awaitAll(
      map(entries, async (contributed) => {
        const { name } = contributed.entry;

        const [environment, { kind: namespace }] = await awaitAll([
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
