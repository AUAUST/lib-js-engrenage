import { filter, find, flatMap, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, getOwn, record } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { aliasesSchema, createLanguageExtensions } from "#project/environments";
import { dataNamespaceKind } from "#project/environments/constants";
import { createTestFileMatcher } from "#project/structure/operations/createTestFileMatcher.ts";
import { resolveAliases } from "#project/structure/operations/resolveAliases.ts";
import { isAliasedNamespaceKind } from "#project/structure/utils/isAliasedNamespaceKind.ts";
import { isModuleLanguage } from "#project/structure/utils/isModuleLanguage.ts";
import { listModuleDeclarations } from "#project/structure/utils/listModuleDeclarations.ts";
import type { Scope } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";
import type { ResolvedAliases } from "#project/structure/types";

/**
 * Resolves the `#…` aliases of `scope`, walking no other workspace.
 *
 * @throws When a workspace holds several namespaces of package entries.
 */
export async function resolveScopeAliases(
  config: ConfigResolver,
  scope: Scope,
): Promise<ResolvedAliases> {
  if (scope.key === rootScope) {
    return config.resolve("aliases");
  }

  const entries = filter(scope.namespaces, ({ kind }) => kind.entries === true);

  if (entries.length > 1) {
    throw new Error(
      `Workspace ${scope.dir} holds several namespaces of package entries, ${join(
        map(entries, ({ name }) => {
          return name;
        }),
        " and ",
      )}, whose source aliases would share one table`,
    );
  }

  const context = await config.resolve("structure.context");

  const [scoped, structure, isTestFile] = await awaitAll([
    config.context.scope(scope.dir),
    context.walk(scope.dir),
    createTestFileMatcher(config),
  ]);

  const [switches, { aliases }, extensionsOf] = await awaitAll([
    scoped.input("aliases"),
    // @debt the source aliases' options come from `src.options` whatever the name of the workspace's entries namespace
    scoped.resolve("src.options"),
    createLanguageExtensions(scoped, isModuleLanguage),
  ]);

  const source = find(entries, ({ name }) => {
    return getOwn(structure, name) !== undefined;
  });

  return resolveAliases({
    filesystem: config.context.filesystem,
    scope: scope.dir,
    options: {
      // @debt a workspace's own `aliases.define` is dropped with the root's it inherits
      global: {
        ...aliasesSchema.resolve(switches, {
          context: undefined,
          path: ["aliases"],
        }),
        define: freeze({}),
      },
      src: aliases,
    },
    bundled: false,
    namespaces: record(
      map(
        filter(scope.namespaces, ({ kind }) => {
          return isAliasedNamespaceKind(kind);
        }),
        ({ name, dirs }) => {
          return [name, dirs];
        },
      ),
    ),
    data: flatMap(scope.namespaces, ({ kind, dirs }) => {
      return kind.name === dataNamespaceKind.name ? dirs : [];
    }),
    outDir: undefined,
    structures: structure,
    source: source?.name,
    declarations: listModuleDeclarations(config.context.languages.languages),
    extensionsOf,
    isTestFile,
  });
}
