import { defineConfig } from "eslint/config";

import { isModuleEntry } from "@auaust/nexus/extensions";
import { isArray, isFunction, isNonEmptyArray } from "@auaust/toolkit";
import { filter, flatMap, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn, hasOwn, keys, record } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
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
  const { ruleFiles, rulesBeside } = entry;

  const loaded = await loadLazy(entry);

  const built = isFunction(loaded);

  if (built && isModuleEntry(entry)) {
    throw new Error(
      `Invalid lint plugin of "${extension}": its default export is a function, while a listed package exports the ESLint plugin itself`,
    );
  }

  return readLintLibrary(extension, built ? await loaded(config) : loaded, {
    built,
    ruleFiles,
    rulesBeside,
  });
}

function isTurnedOn(entry: Rules[string]): boolean {
  const severity = isArray(entry) ? entry[0] : entry;

  return severity !== undefined && severity !== "off" && severity !== 0;
}

function listActiveRules(
  { packs }: LintLibrary,
  taken: readonly string[] | undefined,
  typeAware: boolean,
): string[] {
  return flatMap(entries(packs), ([name, { rules, typeChecked }]) => {
    if (!includes(taken ?? [], name)) {
      return [];
    }

    const run = entries<Rules>({ ...rules, ...(typeAware && typeChecked) });

    return map(
      filter(run, ([, entry]) => isTurnedOn(entry)),
      ([rule]) => rule,
    );
  });
}

/**
 * Replaces the entries of `rules` by those `rulesBeside` states beside a
 * rule of `active`.
 */
function settleBeside(
  rules: Rules,
  rulesBeside: LintLibrary["rulesBeside"],
  active: ReadonlySet<string>,
): Rules {
  const stated: Rules = record(
    flatMap(entries(rulesBeside), ([rule, beside]) => {
      return active.has(rule) ? entries<Rules>(beside) : [];
    }),
  );

  return record(
    map(entries<Rules>(rules), ([rule, entry]) => {
      return [rule, getOwn(stated, rule) ?? entry] as const;
    }),
  );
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
  const shared = filter(entries<Rules>(rules), ([rule]) => {
    return !hasOwn(ruleFiles, rule);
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
    ...flatMap(entries<Rules>(rules), ([rule, entry]) => {
      const stated = getOwn(ruleFiles, rule);

      return stated === undefined
        ? []
        : [
            {
              ...base,
              name: `${name}/${rule}`,
              files: resolveScope(scopes, stated.files ?? files),
              ignores: resolveScope(scopes, stated.ignores ?? []),
              rules: { [rule]: entry },
            },
          ];
    }),
  ];
}

function registerPlugins(
  libraries: readonly LintLibrary[],
  registered: Readonly<Record<string, Plugin>>,
): Readonly<Record<string, Plugin>> {
  const claims = new Map<string, { plugin: Plugin; owner: string }>(
    map(entries(registered), ([prefix, plugin]) => {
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

  const libraries = await awaitAll(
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
          map(keys(packs), (name) => {
            return [name, includes(defaultPacks, name)] as const;
          }),
        ),
      };
    }),
  );

  const active = new Set(
    flatMap(libraries, (library, index) => {
      return listActiveRules(library, taken[index], typeAware);
    }),
  );

  const configs = flatMap(libraries, (library, index) => {
    const { prefix, packs, ruleFiles, rulesBeside } = library;

    return flatMap(entries(packs), ([name, { rules, typeChecked }]) => {
      if (!includes(taken[index], name)) {
        return [];
      }

      const pack = `${pluginName}/packs/${prefix}/${name}`;

      return [
        ...createPackConfigs({
          name: pack,
          rules: settleBeside(rules, rulesBeside, active),
          files: ["files.code"],
          ruleFiles,
          scopes,
        }),
        ...(typeAware
          ? createPackConfigs({
              name: `${pack}/type-aware`,
              rules: settleBeside(typeChecked, rulesBeside, active),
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
