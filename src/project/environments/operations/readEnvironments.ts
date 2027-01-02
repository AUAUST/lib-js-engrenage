import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, freeze } from "@auaust/toolkit/object";

import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
import { listEnvironmentEntries } from "#project/environments/operations/listEnvironmentEntries.ts";
import { listPlacementGlobs } from "#project/environments/operations/listPlacementGlobs.ts";
import { readEnvironment } from "#project/environments/operations/readEnvironment.ts";
import { readScopeNamespaces } from "#project/environments/operations/readScopeNamespaces.ts";
import type { ConfigResolver } from "#project/config";
import type { ContributedEnvironment } from "#project/environments/types";

async function readContributed(
  config: ConfigResolver,
  name: string,
): Promise<ContributedEnvironment> {
  const [environment, { kind: namespace }] = await awaitAll([
    readEnvironment(config, name),
    discoverDeclaredEnvironment(config, name),
  ]);

  return freeze({
    entry: freeze({ name }),
    environment,
    namespace,
  });
}

/**
 * Reads the contributed environments, then those a registration places on a
 * structured top-level namespace.
 */
export async function readEnvironments(
  config: ConfigResolver,
): Promise<readonly ContributedEnvironment[]> {
  const contributed = map(
    await listEnvironmentEntries(config),
    ({ entry }) => entry.name,
  );

  const environments = await awaitAll(
    map(contributed, (name) => readContributed(config, name)),
  );

  const names = new Set(contributed);

  const placed = filter(
    entries(await readScopeNamespaces(config)),
    ([name, { kind }]) => {
      return !names.has(name) && kind.structure !== undefined;
    },
  );

  const registered = await awaitAll(
    map(placed, async ([name, discovered]): Promise<ContributedEnvironment> => {
      const { active, dirs, rootFiles, kind } = discovered;

      return freeze({
        entry: freeze({ name }),
        environment: freeze({
          active,
          dirs,
          rootFiles,
          globs: await listPlacementGlobs(config, dirs),
        }),
        namespace: kind,
      });
    }),
  );

  return freeze([...environments, ...registered]);
}
