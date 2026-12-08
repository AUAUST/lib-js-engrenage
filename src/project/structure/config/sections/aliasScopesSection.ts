import { flatMap } from "@auaust/toolkit/array";
import { freeze, getOwn, record, values } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { declareSection } from "#foundation/options";
import { aliasesSchema, createLanguageExtensions } from "#project/environments";
import { dataNamespaceKind } from "#project/environments/constants";
import { createTestFileMatcher } from "#project/structure/operations/createTestFileMatcher.ts";
import { resolveAliases } from "#project/structure/operations/resolveAliases.ts";
import { isAliasedNamespaceKind } from "#project/structure/utils/isAliasedNamespaceKind.ts";
import { isModuleLanguage } from "#project/structure/utils/isModuleLanguage.ts";
import { listModuleDeclarations } from "#project/structure/utils/listModuleDeclarations.ts";
import type { LoadedContext } from "#batiment/context";
import type { Scope } from "#batiment/scopes";
import type { ResolvedAliases } from "#batiment/structure";
import type { ConfigResolver } from "#project/config";
import type { File } from "#types";

async function resolveWorkspaceAliases({
  config,
  context,
  scope,
  isTestFile,
}: {
  config: ConfigResolver;
  context: LoadedContext;
  scope: Scope;
  isTestFile(file: File): boolean;
}): Promise<ResolvedAliases> {
  const entries = scope.namespaces.filter(({ kind }) => kind.entries === true);

  if (entries.length > 1) {
    throw new Error(
      `Workspace ${scope.dir} holds several namespaces of package entries, ${entries
        .map(({ name }) => {
          return name;
        })
        .join(" and ")}, whose source aliases would share one table`,
    );
  }

  const [scoped, structure] = await Promise.all([
    config.context.scope(scope.dir),
    context.walk(scope.dir),
  ]);

  const [switches, { aliases }, extensionsOf] = await Promise.all([
    scoped.input("aliases"),
    // @debt the source aliases' options come from `src.options` whatever the name of the workspace's entries namespace
    scoped.resolve("src.options"),
    createLanguageExtensions(scoped, isModuleLanguage),
  ]);

  const source = entries.find(({ name }) => {
    return getOwn(structure, name) !== undefined;
  });

  return resolveAliases({
    filesystem: config.context.filesystem,
    scope: scope.dir,
    options: {
      // @debt a workspace's own `aliases.define` is dropped with the root's it inherits
      global: {
        ...aliasesSchema.resolve(switches, undefined, "aliases"),
        define: freeze({}),
      },
      src: aliases,
    },
    bundled: false,
    namespaces: record(
      scope.namespaces
        .filter(({ kind }) => isAliasedNamespaceKind(kind))
        .map(({ name, dirs }) => [name, dirs]),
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

export const aliasScopesSection = declareSection({
  declaration: aliasesSchema,
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, ResolvedAliases>>> {
    const [root, context, isTestFile] = await Promise.all([
      config.resolve("aliases"),
      config.resolve("structure.context"),
      createTestFileMatcher(config),
    ]);

    const { tree } = await context.discover();

    const workspaces = await Promise.all(
      values(tree.scopes)
        .filter(({ key }) => key !== rootScope)
        .map(async (scope) => {
          return [
            scope.key,
            await resolveWorkspaceAliases({
              config,
              context,
              scope,
              isTestFile,
            }),
          ] as const;
        }),
    );

    return freeze(record([[rootScope, root] as const, ...workspaces]));
  },
});
