import { posix } from "node:path";

import { map, toDeduplicated } from "@auaust/toolkit/array";
import { freeze, getOwn, keys, values } from "@auaust/toolkit/object";

import {
  getFileEnvironment,
  type EnvironmentPlacements,
} from "#batiment/environments/index.ts";
import { getNamespaceId } from "#batiment/scopes/index.ts";
import {
  getNamespaceCategory,
  listImportableDirectories,
  listNamespaceDirectories,
  type NamespaceStructure,
} from "#batiment/structure/index.ts";
import {
  listNamespaceEnvironments,
  readScopeNamespaces,
} from "#project/environments/index.ts";
import { resolveScopeExports } from "#project/structure/operations/resolveScopeExports.ts";
import { listDirectoryEnvironments } from "#project/structure/utils/listDirectoryEnvironments.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ImportableEnvironment } from "#project/structure/types/ImportableEnvironment.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";

function listNamespaceDirectoryPaths(
  structure: NamespaceStructure,
): readonly Directory[] {
  return map(listNamespaceDirectories(structure), ({ directory }) => directory);
}

/**
 * Lists the environments of `structure` whose modules the code of `from` may
 * import: those of each directory the directories of `from` may import.
 */
function listReachableDirectoryEnvironments(
  placements: EnvironmentPlacements,
  structure: NamespaceStructure,
  from: Directories,
): readonly string[] {
  const covered = listDirectoryEnvironments(
    placements,
    listNamespaceDirectoryPaths(structure),
  );

  const reachable = toDeduplicated(
    from.flatMap((directory) => {
      return listImportableDirectories(structure, directory);
    }),
  );

  return toDeduplicated(
    reachable.flatMap((directory) => {
      return covered.get(directory) ?? [];
    }),
  );
}

/**
 * Lists the environments of the scope `config` resolves whose modules the code
 * of `environment` may import: itself, the environments of the directories of
 * its namespaces its own may import, and those of the directories of other
 * namespaces its namespaces' grants reach, with the directories those import.
 */
async function listScopeEnvironments(
  config: ConfigResolver,
  environment: string,
): Promise<readonly string[]> {
  const [
    { namespaces: forbidden, directories, entries },
    namespaces,
    structures,
    context,
  ] = await Promise.all([
    config.resolve("importGrants"),
    readScopeNamespaces(config),
    config.resolve("structure"),
    config.resolve("structure.context"),
  ]);

  const { environments } = await context.discover();

  const { scopeDir } = config.context;

  const names = keys(namespaces);

  const placed = new Map(
    await Promise.all(
      map(names, async (namespace) => {
        const placements = await listNamespaceEnvironments(
          config,
          (_kind, name) => name === namespace,
        );

        return [namespace, placements] as const;
      }),
    ),
  );

  const importers = names.filter((namespace) => {
    return placed.get(namespace)?.includes(environment) === true;
  });

  function isGranted(importer: string, target: string): boolean {
    const denied = forbidden[getNamespaceId(scopeDir, importer)];

    const category = getNamespaceCategory(
      getNamespaceId(scopeDir, target),
      entries,
    );

    return denied !== undefined && !denied.includes(category);
  }

  function listOwnEnvironments(namespace: string): readonly string[] {
    const structure = getOwn(structures, namespace);

    if (structure === undefined) {
      return placed.get(namespace) ?? [];
    }

    const covered = listDirectoryEnvironments(
      environments.placements,
      listNamespaceDirectoryPaths(structure),
    );

    const own = [...covered]
      .filter(([, placedOn]) => placedOn.includes(environment))
      .map(([directory]) => directory);

    return listReachableDirectoryEnvironments(
      environments.placements,
      structure,
      own,
    );
  }

  /**
   * Lists the environments of `target` its importers' grants reach: every one
   * placed on it, unless each granting importer reaches only some directories.
   */
  function listGrantedEnvironments(target: string): readonly string[] {
    const targetId = getNamespaceId(scopeDir, target);

    const reaches = importers
      .filter((importer) => isGranted(importer, target))
      .map((importer) => {
        return directories[getNamespaceId(scopeDir, importer)]?.[targetId];
      });

    if (reaches.length === 0) {
      return [];
    }

    if (reaches.includes(undefined)) {
      return placed.get(target) ?? [];
    }

    const reached = toDeduplicated(
      reaches.flatMap((dirs) => {
        return dirs ?? [];
      }),
    );

    const structure = getOwn(structures, target);

    return structure === undefined
      ? toDeduplicated(
          [
            ...listDirectoryEnvironments(
              environments.placements,
              reached,
            ).values(),
          ].flat(),
        )
      : listReachableDirectoryEnvironments(
          environments.placements,
          structure,
          reached,
        );
  }

  // @debt reads grants per namespace: per-variant file grants are ignored, so a test variant gets the environments of every namespace its namespace's grants reach
  const reached = names.flatMap((target) => {
    return importers.includes(target)
      ? listOwnEnvironments(target)
      : listGrantedEnvironments(target);
  });

  return toDeduplicated([environment, ...reached]);
}

/**
 * Lists the environments of the workspace dependency at `scope` its package
 * exposes: those of the files its `exports` map.
 */
function listExposedEnvironments(
  placements: EnvironmentPlacements,
  scope: Directory,
  exports: Readonly<Record<string, string>> | undefined,
): readonly string[] {
  // @debt locates a `*` pattern target by its directory above the first `*`, so an environment placed only below that directory is missed
  return toDeduplicated(
    values(exports ?? {}).flatMap((target) => {
      return getFileEnvironment(placements, posix.join(scope, target)) ?? [];
    }),
  );
}

/**
 * Lists the environments whose modules the code of `environment`, registered in
 * the scope `config` resolves, may import: those of its scope, then, for each
 * workspace dependency of the scope, the environments its package exposes with
 * those they may import in turn, each scope's dependencies included.
 */
export async function listImportableEnvironments(
  config: ConfigResolver,
  environment: string,
): Promise<readonly ImportableEnvironment[]> {
  const [{ scopes }, exposed, context] = await Promise.all([
    config.resolve("importGrants"),
    resolveScopeExports(config),
    config.resolve("structure.context"),
  ]);

  const { environments } = await context.discover();

  const walked = new Set<string>();

  async function walk(
    scoped: ConfigResolver,
    name: string,
  ): Promise<readonly ImportableEnvironment[]> {
    const { scopeDir } = scoped.context;
    const key = `${scopeDir}\0${name}`;

    if (walked.has(key)) {
      return [];
    }

    walked.add(key);

    const own = await listScopeEnvironments(scoped, name);

    const reached = await Promise.all(
      map(scopes.get(scopeDir) ?? [], async (dependency) => {
        const names = listExposedEnvironments(
          environments.placements,
          dependency,
          exposed.get(dependency),
        );

        const dependencyConfig = await config.context.scope(dependency);

        const walks = await Promise.all(
          map(names, (exposedName) => walk(dependencyConfig, exposedName)),
        );

        return walks.flat();
      }),
    );

    return [
      ...map(own, (ownName) => {
        return freeze({ scope: scopeDir, environment: ownName });
      }),
      ...reached.flat(),
    ];
  }

  const listed = await walk(config, environment);

  return [
    ...new Map(
      map(listed, (entry) => {
        return [`${entry.scope}\0${entry.environment}`, entry] as const;
      }),
    ).values(),
  ];
}
