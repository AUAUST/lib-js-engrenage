import {
  filter,
  find,
  flatMap,
  includes,
  map,
  toDeduplicated,
  first as toolkitFirst,
  toSorted,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { getNamespaceId } from "#batiment/scopes";
import { filesIn } from "#foundation/filesystem";
import { readScopeNamespaces } from "#project/environments";
import { listImportableEnvironments } from "#project/structure";
import { environmentDeclarationsFile } from "#project/tsconfig";
import type { ConfigResolver, LoadedConfig } from "#project/config";
import type { Directory, File } from "#types";

function isDirectoryWithin(directory: Directory, ancestor: Directory): boolean {
  return (
    ancestor === "." ||
    directory === ancestor ||
    startsWith(directory, `${ancestor}/`)
  );
}

/**
 * Creates the check of whether the grants of the namespace `name` names, in
 * the scope `config` resolves, reach a directory of that scope: those of the
 * innermost namespace holding it reach it unless they list other directories.
 */
async function createDirectoryReach(
  config: ConfigResolver,
  name: string,
): Promise<(directory: Directory) => boolean> {
  const [{ directories }, namespaces] = await awaitAll([
    config.resolve("importGrants"),
    readScopeNamespaces(config),
  ]);

  const { scopeDir } = config.context;

  // @debt reads the grants of the namespace named after the environment, so an environment placed in a namespace of another name keeps every directory its importable environments hold
  const reaches = directories[getNamespaceId(scopeDir, name)] ?? {};

  const holders = flatMap(entries(namespaces), ([namespace, { dirs }]) => {
    return map(dirs, (dir) => [dir, namespace] as const);
  });

  return (directory) => {
    const [, target] = (
      toolkitFirst(
        toSorted(
          filter(holders, ([dir]) => {
            return isDirectoryWithin(directory, dir);
          }),
          ([first], [second]) => {
            return second.length - first.length;
          },
        ),
      ) ?? []
    );

    const reached = target === undefined
      ? undefined
      : getOwn(reaches, getNamespaceId(scopeDir, target));

    return reached === undefined || includes(reached, directory);
  };
}

/**
 * Lists the `env.d.ts` at the root of each directory of the environments
 * `name`, registered in the scope at `scope`, may import, when it exists and,
 * in that scope, its namespace's grants reach the directory. Its own file
 * already matches its globs.
 */
export async function listImportedDeclarations(
  config: LoadedConfig,
  name: string,
  scope: Directory,
): Promise<readonly File[]> {
  const scoped = await config.context.scope(scope);

  const [importable, context, isReached] = await awaitAll([
    listImportableEnvironments(scoped, name),
    config.resolve("structure.context"),
    createDirectoryReach(scoped, name),
  ]);

  const { environments } = await context.discover();

  const candidates = flatMap(importable, (entry) => {
    if (entry.scope === scope && entry.environment === name) {
      return [];
    }

    const instance = find(environments.instances, (candidate) => {
      return (
        candidate.scope === entry.scope &&
        candidate.environment === entry.environment
      );
    });

    const dirs = instance === undefined
      ? []
      : filter(instance.dirs, (dir) => {
          return entry.scope !== scope || isReached(dir);
        });

    return filesIn(dirs, environmentDeclarationsFile);
  });

  const files = toDeduplicated(candidates);

  const existing = await awaitAll(
    map(files, (file) => config.context.filesystem.exists(file)),
  );

  return filter(files, (_file, index) => existing[index]);
}
