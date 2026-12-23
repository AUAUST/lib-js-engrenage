import { flatMap, includes, map } from "@auaust/toolkit/array";
import { entries, keys, record } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import {
  defaultPacks,
  pluginName,
  typeAwareFiles,
} from "#tools/eslint/constants";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { createTypeAwareLanguageOptions } from "#tools/eslint/utils/createTypeAwareLanguageOptions.ts";
import { readLintLibrary } from "#tools/eslint/utils/readLintLibrary.ts";
import type { LoadedConfig } from "#project/config";
import type {
  Config,
  LintLibrary,
  Plugin,
  ScopeSources,
} from "#tools/eslint/types";
import type { Directory } from "#types";

const packsSlot = "eslint.packs";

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
 * active extensions contribute and the project takes: type-aware rules only on
 * the files linted with types, and only under `typeAware`.
 *
 * @throws {Error} A plugin breaks the pack convention or claims a prefix
 * another holds, `registered` ones included, or the project's choice names
 * an unknown pack.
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
    map(contributions, async ({ entry, extension }) => {
      return readLintLibrary(extension.name, await loadLazy(entry));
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

  const configs = flatMap(libraries, ({ prefix, packs }, index) => {
    return flatMap(entries(packs), ([name, { rules, typeChecked }]) => {
      if (!taken[index]?.includes(name)) {
        return [];
      }

      const pack = `${pluginName}/packs/${prefix}/${name}`;

      return [
        {
          name: pack,
          files: resolveScope(scopes, ["files.code"]),
          rules,
        },
        ...(typeAware && keys(typeChecked).length > 0
          ? [
              {
                name: `${pack}/type-aware`,
                files: resolveScope(scopes, typeAwareFiles),
                languageOptions: createTypeAwareLanguageOptions(root),
                rules: typeChecked,
              },
            ]
          : []),
      ];
    });
  });

  return [{ name: `${pluginName}/packs/plugins`, plugins }, ...configs];
}
