import { filter, find, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, entries, freeze, keys, record } from "@auaust/toolkit/object";

import { readOptionSource } from "#project/structure/operations/readOptionSource.ts";
import { readStatement } from "#project/structure/operations/readStatement.ts";
import type { NamespacePlacement } from "#batiment/context";
import type { ConfigResolver } from "#project/config";
import type {
  ContributedEnvironmentEntry,
  EnvironmentPresetEntry,
} from "#project/environments";

async function readContributedStatements(
  config: ConfigResolver,
  name: string,
  contributed: object,
): Promise<NamespacePlacement["contributed"]> {
  const statements = await awaitAll(
    map(entries(contributed), async ([field, value]: [string, unknown]) => {
      const statement = await readStatement(
        config,
        { key: "environments", path: ["environments", name, field] },
        value,
      );

      return [field, statement] as const;
    }),
  );

  return freeze(defined(record(statements)));
}

// @debt placing a namespace per registration of a preset naming a namespace kind is a model rule batiment's discovery could own, with the preset's `namespace` field on batiment's `EnvironmentPreset`
/**
 * Places a top-level namespace for each `environments` registration that no
 * contributed environment names, of the namespace kind its preset names.
 *
 * @throws When a registration describes a namespace but places none.
 */
export async function readRegisteredPlacements(
  config: ConfigResolver,
  entries: readonly ContributedEnvironmentEntry[],
  presets: readonly EnvironmentPresetEntry[],
): Promise<readonly NamespacePlacement[]> {
  const registrations = await config.resolve("environments");

  const contributed = new Set(map(entries, ({ entry }) => entry.name));

  const placements = await awaitAll(
    map(registrations, async (registration) => {
      const { name, purpose, debt, contributed: fields = {} } = registration;

      const kind = find(presets, (preset) => {
        return preset.name === registration.preset;
      })?.namespace;

      if (contributed.has(name) || kind === undefined) {
        const stated = keys({ ...defined({ purpose, debt }), ...fields });

        if (stated.length > 0) {
          throw new Error(
            `environments.${name} sets ${join(stated, ", ")} for a top-level namespace, which it places none of: its preset "${registration.preset}" names no namespace kind or an environment named ${name} is contributed`,
          );
        }

        return;
      }

      const key = "environments";

      const [source, statedPurpose, statedDebt, statedFields] = await awaitAll([
        readOptionSource(config, key, [key, name, "preset"]),
        readStatement(config, { key, path: [key, name, "purpose"] }, purpose),
        readStatement(config, { key, path: [key, name, "debt"] }, debt),
        readContributedStatements(config, name, fields),
      ]);

      return freeze(
        defined({
          name,
          kind: freeze({ value: kind, config: source }),
          dirs: registration.dirs,
          files: registration.files,
          purpose: statedPurpose,
          debt: statedDebt,
          contributed: statedFields,
        }),
      );
    }),
  );

  return freeze(filter(placements, (placement) => placement !== undefined));
}
