import { defineConfig } from "eslint/config";
import { configs as typescriptConfigs } from "typescript-eslint";

import { isArray } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";

import { rootScope } from "#batiment/scopes/constants.ts";
import { filesIn, withExtensions } from "#foundation/filesystem/index.ts";
import { readSelectedLanguage } from "#project/environments/index.ts";
import {
  anyFile,
  pluginName,
  rolesPluginName,
  typescriptLanguage,
} from "#tools/eslint/constants.ts";
import { createConventionRules } from "#tools/eslint/operations/createConventionRules.ts";
import { createRecommendedRules } from "#tools/eslint/operations/createRecommendedRules.ts";
import { resolveConventionSections } from "#tools/eslint/operations/resolveConventionSections.ts";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { resolveScopeSources } from "#tools/eslint/operations/resolveScopeSources.ts";
import { selectConventions } from "#tools/eslint/operations/selectConventions.ts";
import { createImportPresets } from "#tools/eslint/utils/createImportPresets.ts";
import { createPlugin } from "#tools/eslint/utils/createPlugin.ts";
import { createRoleRules } from "#tools/eslint/utils/createRoleRules.ts";
import { resolveInfoRules } from "#tools/eslint/utils/resolveInfoRules.ts";
import type { ConfigContext, LoadedConfig } from "#project/config/index.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";
import type { Config } from "#tools/eslint/types/Config.ts";
import type { RoleRuleLoaders } from "#tools/eslint/types/RoleRuleLoaders.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";
import type { Glob } from "#types/Glob.ts";

async function readTypescriptFiles(
  config: LoadedConfig,
): Promise<Glob | undefined> {
  const language = await readSelectedLanguage(config, typescriptLanguage);

  return language === undefined
    ? undefined
    : withExtensions("**/*", language.extensions);
}

function confine(
  configs: readonly Config[],
  dir: Directory,
  nested: Directories,
): Config[] {
  const excluded = filesIn(nested, anyFile);

  function confineFiles(files: Config["files"]): Pick<Config, "files"> {
    if (dir === rootScope) {
      return files === undefined ? {} : { files };
    }

    const within = filesIn(dir, anyFile);

    if (files === undefined) {
      return { files: [...within] };
    }

    return {
      files: files.map((entry) => {
        return [...within, ...(isArray(entry) ? entry : [entry])];
      }),
    };
  }

  return flatMap(configs, ({ files, ignores, ...config }) => {
    if (files?.length === 0) {
      return [];
    }

    const ignored = [...(ignores ?? []), ...excluded];

    return [
      {
        ...config,
        ...confineFiles(files),
        ...(ignored.length === 0 ? {} : { ignores: ignored }),
      },
    ];
  });
}

/**
 * Builds the ESLint config objects of one scope from its own config: its plugin
 * rules, recommended rules, import presets, selected conventions and role rules,
 * confined to its directory and leaving out the `nested` scopes' directories.
 * Rules resolve paths against `context`, the project root's.
 *
 * @throws {Error} A convention category or name in `settings` is unknown, or no
 * extension contributes a language an environment selects.
 */
export async function createScopeRules({
  config,
  nested,
  context,
  categories,
  settings,
  typeAware,
  recommended,
  roleRuleLoaders,
}: {
  config: LoadedConfig;
  nested: Directories;
  context: ConfigContext;
  categories: Readonly<Record<string, Readonly<Record<string, Convention>>>>;
  settings: Readonly<
    Record<string, boolean | Partial<Record<string, boolean>>>
  >;
  typeAware: boolean;
  recommended: boolean;
  roleRuleLoaders: RoleRuleLoaders;
}): Promise<Config[]> {
  const [
    scopes,
    traits,
    dependencies,
    structure,
    entities,
    resolveImport,
  ] = await Promise.all([
    resolveScopeSources(config),
    config.resolve("traits"),
    config.resolve("dependencies"),
    config.resolve("structure"),
    config.resolve("entities"),
    config.resolve("importResolver"),
  ]);

  const selected = selectConventions({
    categories,
    settings,
    typeAware,
    traits,
    dependencies,
  });

  const [sections, roleRules] = await Promise.all([
    resolveConventionSections(
      config,
      map(selected, ({ convention }) => convention),
    ),
    createRoleRules(
      {
        structure,
        entities,
        resolveImport,
      },
      roleRuleLoaders,
    ),
  ]);

  // @debt the project-only `files` key lists the root scope's published, private and discovered files alone, so references to them, type-aware recommended rules included, reach no workspace file
  const codeFiles = resolveScope(scopes, ["files.code"]);

  return confine(
    defineConfig(
      {
        name: `${pluginName}/plugins/${config.context.scopeDir}`,
        plugins: {
          [pluginName]: createPlugin(categories, sections, context),
          ...(roleRules.configs.length === 0
            ? {}
            : { [rolesPluginName]: roleRules.plugin }),
        },
      },
      {
        files: codeFiles,
        extends: [typescriptConfigs.base],
      },
      recommended
        ? createRecommendedRules({
            root: context.root,
            scopes,
            typeAware,
          })
        : [],
      settings.imports === false
        ? []
        : createImportPresets({
            codeFiles,
            typescriptFiles: await readTypescriptFiles(config),
            tsconfig: await config.resolve("tsconfigPath"),
          }),
      resolveInfoRules(
        createConventionRules({
          selected,
          sections,
          scopes,
          context,
        }),
      ),
      ...roleRules.configs,
    ),
    config.context.scopeDir,
    nested,
  );
}
