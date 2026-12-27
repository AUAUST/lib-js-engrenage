import { defineConfig } from "eslint/config";
import { configs as typescriptConfigs } from "typescript-eslint";

import { isArray } from "@auaust/toolkit";
import { assemble, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn, record } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { filesIn, withExtensions } from "#foundation/filesystem";
import { readSelectedLanguage } from "#project/environments";
import {
  anyFile,
  pluginName,
  replacedRules,
  rolesPluginName,
} from "#tools/eslint/constants";
import { createPackRules } from "#tools/eslint/operations/createPackRules.ts";
import { createRecommendedRules } from "#tools/eslint/operations/createRecommendedRules.ts";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { resolveScopeSources } from "#tools/eslint/operations/resolveScopeSources.ts";
import { createImportPresets } from "#tools/eslint/utils/createImportPresets.ts";
import { createRoleRules } from "#tools/eslint/utils/createRoleRules.ts";
import { createStructureRules } from "#tools/eslint/utils/createStructureRules.ts";
import { typescript } from "#tools/typescript/constants";
import type { ConfigContext, LoadedConfig } from "#project/config";
import type { Config, Plugin, RoleRuleLoaders } from "#tools/eslint/types";
import type { Directories, Directory, Glob } from "#types";

async function readTypescriptFiles(
  config: LoadedConfig,
): Promise<Glob | undefined> {
  const language = await readSelectedLanguage(config, typescript);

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
      files: map(files, (entry) => {
        return [...within, ...(isArray(entry) ? entry : [entry])];
      }),
    };
  }

  return flatMap(configs, ({ files, ignores, ...config }) => {
    if (files?.length === 0) {
      return [];
    }

    const ignored = assemble(ignores, excluded);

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
 * Builds the ESLint config objects of one scope from its own config: its upstream
 * presets, packs, role rules and those of namespaces and domains, confined to
 * its directory and leaving out the `nested` scopes' directories. Rules resolve
 * paths against `context`, the project root's.
 *
 * @throws {Error} No extension contributes a language an environment selects, or
 * a contributed plugin is refused.
 */
export async function createScopeRules({
  config,
  nested,
  context,
  typeAware,
  recommended,
  roleRuleLoaders,
  plugins,
}: {
  config: LoadedConfig;
  nested: Directories;
  context: ConfigContext;
  typeAware: boolean;
  recommended: boolean;
  roleRuleLoaders: RoleRuleLoaders;
  /**
   * The plugins registered for every scope.
   */
  plugins: Readonly<Record<string, Plugin>>;
}): Promise<Config[]> {
  const [scopes, structure, entities, resolveImport, tree] = await awaitAll([
    resolveScopeSources(config),
    config.resolve("structure"),
    config.resolve("entities"),
    config.resolve("importResolver"),
    config.resolve("scopes"),
  ]);

  const roleRules = await createRoleRules(
    {
      structure,
      entities,
      resolveImport,
    },
    roleRuleLoaders,
  );

  // @debt the project-only `files` key lists the root scope's published and private files alone, so references to them, type-aware recommended rules included, reach no workspace file
  const codeFiles = resolveScope(scopes, ["files.code"]);

  const engrenageConfigs = defineConfig(
    roleRules.configs.length === 0
      ? []
      : {
          name: `${pluginName}/plugins/${config.context.scopeDir}`,
          plugins: { [rolesPluginName]: roleRules.plugin },
        },
    {
      files: codeFiles,
      extends: [typescriptConfigs.base],
    },
    recommended
      ? [
          createRecommendedRules({
            root: context.root,
            scopes,
            typeAware,
          }),
          createImportPresets({
            codeFiles,
            typescriptFiles: await readTypescriptFiles(config),
            tsconfig: await config.resolve("tsconfigPath"),
          }),
          {
            name: `${pluginName}/recommended/replaced`,
            files: codeFiles,
            rules: replacedRules,
          },
        ]
      : [],
  );

  const registered = record([
    ...entries(plugins),
    ...flatMap(engrenageConfigs, (own) => entries(own.plugins ?? {})),
  ]);

  const packs = await createPackRules({
    config,
    root: context.root,
    scopes,
    typeAware,
    registered,
  });

  const namespaces = (
    getOwn(tree.scopes, config.context.scopeDir)?.namespaces ?? []
  );

  return confine(
    [
      ...engrenageConfigs,
      ...packs,
      ...roleRules.configs,
      ...createStructureRules(structure, namespaces),
    ],
    config.context.scopeDir,
    nested,
  );
}
