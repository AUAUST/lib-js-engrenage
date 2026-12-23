import { defineConfig } from "eslint/config";

import { isFunction } from "@auaust/toolkit";
import { flatMap, includes, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { entries, getOwn, hasOwn, keys, record } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import { isModuleEntry } from "#nexus/extensions";
import {
  defaultPacks,
  pluginName,
  typeAwareFiles,
} from "#tools/eslint/constants";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { createTypeAwareLanguageOptions } from "#tools/eslint/utils/createTypeAwareLanguageOptions.ts";
import { readLintLibrary } from "#tools/eslint/utils/readLintLibrary.ts";
import { resolveInfoRules } from "#tools/eslint/utils/resolveInfoRules.ts";
import type { LoadedConfig } from "#project/config";
import type { PackEntry } from "#tools/eslint/ports";
import type {
  Config,
  ConfigObject,
  LintLibrary,
  Plugin,
  RuleFiles,
  Rules,
  ScopeReferences,
  ScopeSources,
} from "#tools/eslint/types";
import type { Directory } from "#types";

const packsSlot = "eslint.packs";

async function loadLibrary(
  extension: string,
  entry: PackEntry,
  config: LoadedConfig,
): Promise<LintLibrary> {
  const { ruleFiles } = entry;

  const loaded = await loadLazy(entry);

  if (!isFunction(loaded)) {
    return readLintLibrary(extension, loaded, { built: false, ruleFiles });
  }

  if (isModuleEntry(entry)) {
    throw new Error(
      `Invalid lint plugin of "${extension}": its default export is a function, while a listed package exports the ESLint plugin itself`,
    );
  }

  return readLintLibrary(extension, await loaded(config), {
    built: true,
    ruleFiles,
  });
}

function createPackConfigs({
  name,
  rules,
  files,
  ruleFiles,
  scopes,
  languageOptions,
}: {
  name: string;
  rules: Rules;
  /**
   * The files of the rules `ruleFiles` states none for.
   */
  files: ScopeReferences;
  ruleFiles: Readonly<Record<string, RuleFiles>>;
  scopes: ScopeSources;
  languageOptions?: ConfigObject["languageOptions"];
}): ConfigObject[] {
  const shared = entries<Rules>(rules).filter(([rule]) => {
    return !hasOwn(ruleFiles, rule);
  });

  const placed = flatMap(entries<Rules>(rules), ([rule, entry]) => {
    const stated = getOwn(ruleFiles, rule);

    return stated === undefined
      ? []
      : [
          {
            rule,
            entry,
            stated,
          },
        ];
  });

  const base = languageOptions === undefined ? {} : { languageOptions };

  return [
    ...(isNonEmptyArray(shared)
      ? [
          {
            ...base,
            name,
            files: resolveScope(scopes, files),
            rules: record(shared),
          },
        ]
      : []),
    ...map(placed, ({ rule, entry, stated }) => {
      return {
        ...base,
        name: `${name}/${rule}`,
        files: resolveScope(scopes, stated.files ?? files),
        ignores: resolveScope(scopes, stated.ignores ?? []),
        rules: { [rule]: entry },
      };
    }),
  ];
}

function registerPlugins(
  libraries: readonly LintLibrary[],
  registered: Readonly<Record<string, Plugin>>,
): Readonly<Record<string, Plugin>> {
  const claims = new Map<string, { plugin: Plugin; owner: string }>(
    entries(registered).map(([prefix, plugin]) => {
      return [prefix, { plugin, owner: pluginName }] as const;
    }),
  );

  for (const { extension, prefix, plugin } of libraries) {
    const claim = claims.get(prefix);

    if (claim !== undefined && claim.plugin !== plugin) {
      throw new Error(
        `The lint plugin of "${extension}" claims the prefix "${prefix}", which a plugin of "${claim.owner}" holds`,
      );
    }

    claims.set(prefix, { plugin, owner: claim?.owner ?? extension });
  }

  return record(
    map(libraries, ({ prefix, plugin }) => [prefix, plugin] as const),
  );
}

/**
 * Builds the config objects running, in the scope of `config`, the packs its
 * active extensions contribute and the project takes: each rule on the files its
 * entry states, by default code files, or for type-aware rules, which run only
 * under `typeAware`, those linted with types.
 *
 * @throws {Error} A plugin breaks the pack convention or claims a prefix another
 * holds, `registered` ones included, an entry states files for a rule its
 * plugin lacks, a listed package exports a function, or the project's choice
 * names an unknown pack.
 */
export async function createPackRules({
  config,
  root,
  scopes,
  typeAware,
  registered,
}: {
  config: LoadedConfig;
  root: Directory;
  scopes: ScopeSources;
  typeAware: boolean;
  registered: Readonly<Record<string, Plugin>>;
}): Promise<Config[]> {
  const { registry } = config.context;

  const contributions = await registry.contributions(packsSlot, config);

  if (contributions.length === 0) {
    return [];
  }

  const libraries = await Promise.all(
    map(contributions, ({ entry, extension }) => {
      return loadLibrary(extension.name, entry, config);
    }),
  );

  const plugins = registerPlugins(libraries, registered);

  const taken = registry.chooseNames(
    packsSlot,
    map(libraries, ({ extension, packs }) => {
      return {
        extension,
        names: record(
          keys(packs).map((name) => {
            return [name, includes(defaultPacks, name)] as const;
          }),
        ),
      };
    }),
  );

  const configs = flatMap(libraries, ({ prefix, packs, ruleFiles }, index) => {
    return flatMap(entries(packs), ([name, { rules, typeChecked }]) => {
      if (!taken[index]?.includes(name)) {
        return [];
      }

      const pack = `${pluginName}/packs/${prefix}/${name}`;

      return [
        ...createPackConfigs({
          name: pack,
          rules,
          files: ["files.code"],
          ruleFiles,
          scopes,
        }),
        ...(typeAware
          ? createPackConfigs({
              name: `${pack}/type-aware`,
              rules: typeChecked,
              files: typeAwareFiles,
              ruleFiles,
              scopes,
              languageOptions: createTypeAwareLanguageOptions(root),
            })
          : []),
      ];
    });
  });

  return defineConfig(
    { name: `${pluginName}/packs/plugins`, plugins },
    resolveInfoRules(configs),
  );
}
