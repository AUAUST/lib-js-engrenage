import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn, record } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { declareSection } from "#foundation/options";
import {
  aliasesSchema,
  createLanguageExtensions,
  readEnvironments,
} from "#project/environments";
import { createTestFileMatcher } from "#project/structure/operations/createTestFileMatcher.ts";
import { readOutDir } from "#project/structure/operations/readOutDir.ts";
import { resolveAliases } from "#project/structure/operations/resolveAliases.ts";
import { isAliasedNamespaceKind } from "#project/structure/utils/isAliasedNamespaceKind.ts";
import { isModuleLanguage } from "#project/structure/utils/isModuleLanguage.ts";
import { listModuleDeclarations } from "#project/structure/utils/listModuleDeclarations.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedAliases } from "#project/structure/types";

export const aliasesSection = declareSection({
  declaration: aliasesSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<ResolvedAliases> {
    const option = await config.resolve("src.options");

    const global = reading.resolve(undefined);

    const [
      environments,
      data,
      traits,
      trees,
      execution,
      extensionsOf,
      isTestFile,
    ] = await awaitAll([
      readEnvironments(config),
      config.resolve("data"),
      config.resolve("traits"),
      config.resolve("structure"),
      config.resolve("environments.execution"),
      createLanguageExtensions(config, isModuleLanguage),
      createTestFileMatcher(config),
    ]);

    return resolveAliases({
      filesystem: config.context.filesystem,
      scope: rootScope,
      options: { global, src: option.aliases },
      bundled: getOwn(execution, "src")?.bundled ?? false,
      namespaces: record(
        map(
          filter(environments, ({ namespace, environment }) => {
            return environment.active && isAliasedNamespaceKind(namespace);
          }),
          ({ entry, environment }) => [entry.name, environment.dirs],
        ),
      ),
      // @debt the root's `data` alias follows the `data` environment and the `published` trait while a workspace's follows its namespace kind (`aliasScopesSection`), so an unpublished project whose `data` namespace is of kind `shipped` still gets an alias its grants forbid
      data: data.active && !traits.published ? data.dirs : [],
      outDir: await readOutDir(config),
      structures: trees,
      source: trees.src === undefined ? undefined : "src",
      declarations: listModuleDeclarations(config.context.languages.languages),
      extensionsOf,
      isTestFile,
    });
  },
});
