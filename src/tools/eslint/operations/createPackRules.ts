import { defineConfig } from "eslint/config";

import { isModuleEntry } from "@auaust/nexus/extensions";
import { isArray, isFunction, isNonEmptyArray } from "@auaust/toolkit";
import { filter, flatMap, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import {
  entries,
  getOwn,
  hasOwn,
  keys,
  record,
  values,
} from "@auaust/toolkit/object";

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
import type { ConfigSections, LoadedConfig } from "#project/config";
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
  const { ruleFiles, rulesBeside, rulesByRole } = entry;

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
    rulesByRole,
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

// @debt `deriveInfoRules` reads a rule's `info` severity from the last config setting it, so a role's entry on an `info` rule settles that severity for the whole project
/**
 * Narrows each of `configs` to the files of each role `rulesByRole` names, with
 * the entries it states for the rules the config sets.
 */
function createRoleConfigs(
  configs: readonly ConfigObject[],
  rulesByRole: LintLibrary["rulesByRole"],
  structure: ConfigSections["structure"],
): ConfigObject[] {
  return flatMap(entries(rulesByRole), ([role, stated]) => {
    const placements = filter(
      map(values(structure), (environment) => {
        return getOwn(environment?.roles ?? {}, role);
      }),
      (placement) => placement !== undefined,
    );

    return flatMap(configs, (config) => {
      const own = filter(entries<Rules>(stated), ([rule]) => {
        return hasOwn(config.rules ?? {}, rule);
      });

      if (!isNonEmptyArray(own)) {
        return [];
      }

      return map(placements, ({ files, ignores }) => {
        return {
          ...config,
          name: `${config.name}/roles/${role}`,
          files: flatMap(config.files ?? [], (pattern) => {
            const patterns = isArray(pattern) ? pattern : [pattern];

            return map(files, (file) => {
              return [...patterns, file];
            });
          }),
          ignores: [...(config.ignores ?? []), ...ignores],
          rules: record(own),
        };
      });
    });
  });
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
 * Builds the config objects running, in the scope of `config`, the packs the
 * project takes: each rule on the files its entry states, by default code files,
 * type-aware ones, under `typeAware` alone, on those linted with types; then the
 * entries stated for each role.
 *
 * @throws {Error} A plugin breaks the pack convention or claims a prefix
 * another holds, `registered` ones included, an entry names a rule its
 * plugin lacks, a listed package exports a function, or the project's choice
 * names an unknown pack.
 */
export async function createPackRules({
  config,
  root,
  scopes,
  structure,
  typeAware,
  registered,
}: {
  config: LoadedConfig;
  root: Directory;
  scopes: ScopeSources;
  structure: ConfigSections["structure"];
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
    const { prefix, packs, ruleFiles, rulesBeside, rulesByRole } = library;

    const own = flatMap(entries(packs), ([name, { rules, typeChecked }]) => {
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

    return [...own, ...createRoleConfigs(own, rulesByRole, structure)];
  });

  return defineConfig(
    { name: `${pluginName}/packs/plugins`, plugins },
    resolveInfoRules(configs),
  );
}
