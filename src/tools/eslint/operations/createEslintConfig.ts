import packageJson from "eslint-plugin-package-json";
import perfectionist from "eslint-plugin-perfectionist";
import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import unusedImports from "eslint-plugin-unused-imports";
import { defineConfig } from "eslint/config";

import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn, record, values } from "@auaust/toolkit/object";
import type { Maybe, MaybeArray } from "@auaust/toolkit/types";

import { rootScope } from "#batiment/scopes/constants";
import { validate } from "#foundation/options";
import { listScopeConfigs } from "#project/workspaces";
import { optionsSchema } from "#tools/eslint/config/schemas/optionsSchema.ts";
import { pluginName } from "#tools/eslint/constants";
import { createPackageJsonRules } from "#tools/eslint/operations/createPackageJsonRules.ts";
import { createScopeRules } from "#tools/eslint/operations/createScopeRules.ts";
import { listLintIgnoredGlobs } from "#tools/eslint/operations/listLintIgnoredGlobs.ts";
import { roleRuleLoaders } from "#tools/eslint/roles";
import { createIgnoreRules } from "#tools/eslint/utils/createIgnoreRules.ts";
import type { LoadedConfig } from "#project/config";
import type { Config, Options, Plugin } from "#tools/eslint/types";

const plugins: Readonly<Record<string, Plugin>> = {
  "package-json": packageJson,
  perfectionist,
  sonarjs,
  unicorn,
  "unused-imports": unusedImports,
};

/**
 * Builds engrenage's ESLint config objects for a loaded config: ignores and
 * `package.json` rules, `repository` required only under an `origin` remote, then
 * each scope's upstream presets, packs, and role, namespace and domain rules
 * from its own config, confined to its files; options switch groups off.
 *
 * @throws {Error} An option is invalid, a contributed plugin breaks the pack
 * convention or claims a held prefix, or no extension contributes a language
 * an environment selects.
 */
export async function createEslintConfig(
  config: LoadedConfig,
  options?: Maybe<Options>,
): Promise<Config[]> {
  const { context } = config;

  const {
    ignore,
    recommended,
    packageJson: packageJsonEnabled,
    typeAware,
    roleRules: roleRuleOptions,
  } = validate(optionsSchema, options ?? {}, "ESLint options");

  const [
    { scopes },
    scopeConfigs,
  ] = await awaitAll([config.resolve("scopes"), listScopeConfigs(config)]);

  const loaders = {
    ...roleRuleLoaders,
    ...record(
      map(entries(roleRuleOptions), ([role, roleLoaders]) => {
        return [
          role,
          { ...getOwn(roleRuleLoaders, role), ...roleLoaders },
        ] as const;
      }),
    ),
  };

  const scopeRules = await awaitAll(
    map(scopeConfigs, (scoped) => {
      const { scopeDir } = scoped.context;

      return createScopeRules({
        config: scopeDir === rootScope ? config : scoped,
        nested: map(
          filter(values(scopes), ({ parent }) => parent === scopeDir),
          ({ dir }) => dir,
        ),
        context,
        typeAware,
        recommended,
        roleRuleLoaders: loaders,
        plugins,
      });
    }),
  );

  const configs: MaybeArray<Config>[] = [];

  if (ignore) {
    const [
      ignored,
      git,
    ] = await awaitAll([listLintIgnoredGlobs(config), config.resolve("git")]);

    configs.push(
      createIgnoreRules({
        ignoreFiles: await git.ignoreFiles,
        excludeFiles: await git.excludeFiles,
        root: git.root,
        ignored,
      }),
    );
  }

  if (packageJsonEnabled) {
    const { readOriginUrl } = await import("#tools/git");

    configs.push(
      createPackageJsonRules({
        hasOrigin: (await readOriginUrl(context.root)) !== undefined,
      }),
    );
  }

  return defineConfig(
    {
      name: `${pluginName}/plugins`,
      plugins,
    },
    ...configs,
    ...scopeRules,
  );
}
