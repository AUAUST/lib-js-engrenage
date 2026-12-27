import { filter, flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { readScopeNamespaces } from "#project/environments";
import { readEnvironmentRoles } from "#project/structure/operations/readEnvironmentRoles.ts";
import { listDirectoryEnvironments } from "#project/structure/utils/listDirectoryEnvironments.ts";
import type { NamespaceRoles } from "#batiment/roles";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

const projectRoot = ".";

/**
 * Reads the roles of each directory of the `namespace` environment, their
 * default role presets those of the languages the environments covering
 * that directory select.
 *
 * @returns No entry when the environment's structure is disabled.
 */
export async function readDirectoryRoles(
  config: ConfigResolver,
  namespace: string,
): Promise<ReadonlyMap<Directory, NamespaceRoles>> {
  const [namespaces, context] = await awaitAll([
    readScopeNamespaces(config),
    config.resolve("structure.context"),
  ]);

  const { environments } = await context.discover();

  const directories = filter(
    getOwn(namespaces, namespace)?.dirs ?? [],
    (directory) => directory !== projectRoot,
  );

  const covered = listDirectoryEnvironments(
    environments.placements,
    directories,
  );

  const read = await awaitAll(
    map([...covered], async ([directory, names]) => {
      const roles = await readEnvironmentRoles(config, namespace, names);

      return roles === undefined ? [] : [[directory, roles] as const];
    }),
  );

  return new Map(flat(read));
}
