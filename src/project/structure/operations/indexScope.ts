import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn, record } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { createEntityIndex, type EntityIndex } from "#batiment/structure";
import { readSelectedLanguages } from "#project/environments";
import { readOutDir } from "#project/structure/operations/readOutDir.ts";
import { resolveScopeAliases } from "#project/structure/operations/resolveScopeAliases.ts";
import { resolveTestPatterns } from "#project/structure/operations/resolveTestPatterns.ts";
import { listModuleExtensions } from "#project/structure/utils/listModuleExtensions.ts";
import type { Scope } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";

/**
 * Walks `scope` and indexes its files from its own config.
 */
export async function indexScope(
  config: ConfigResolver,
  scope: Scope,
): Promise<EntityIndex> {
  const [context, scoped] = await awaitAll([
    config.resolve("structure.context"),
    scope.key === rootScope ? config : config.context.scope(scope.dir),
  ]);

  const [
    { environments, namespaces },
    structure,
    testPatterns,
    roles,
    aliases,
    packageJson,
    outDir,
    languages,
  ] = await awaitAll([
    context.discover(),
    context.walk(scope.dir),
    resolveTestPatterns(scoped),
    scoped.resolve("environmentRoles"),
    // @debt `aliases.scopes` resolves the same aliases again when both keys are read, since only the tree-wide record is memoized
    resolveScopeAliases(config, scope),
    scoped.resolve("packageJson"),
    // @debt a workspace's build output reads as files outside its namespaces, since `build.outDir` resolves for the root alone
    scope.key === rootScope ? readOutDir(config) : undefined,
    readSelectedLanguages(scoped),
  ]);

  return createEntityIndex({
    root: config.context.root,
    scope,
    structure,
    rootFiles: record(
      map(
        entries(getOwn(namespaces, scope.dir) ?? {}),
        ([name, { rootFiles }]) => [name, rootFiles] as const,
      ),
    ),
    // @debt a workspace directory that only a root placement encloses gets that placement's environment, of which its own scope has no instance
    environments: environments.placements,
    roles,
    testPatterns,
    outDir,
    aliases: [...aliases.src, ...aliases.global],
    extensions: listModuleExtensions(languages),
    packageName: packageJson.optional.name,
  });
}
