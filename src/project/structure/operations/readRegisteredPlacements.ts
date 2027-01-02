import { filter, find, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, entries, freeze, keys, record } from "@auaust/toolkit/object";

import { readOptionSource } from "#project/structure/operations/readOptionSource.ts";
import { readStatement } from "#project/structure/operations/readStatement.ts";
import type { NamespacePlacement } from "#batiment/context";
import type { NamespacePlacementEntry } from "#batiment/definitions";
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

/**
 * The namespace kind of a registration: the one a preset the project sets
 * instead of the placement's names, else the placement's own, else the one
 * its preset names.
 */
function resolveKind(
  preset: string,
  placement: NamespacePlacementEntry | undefined,
  presets: readonly EnvironmentPresetEntry[],
): string | undefined {
  function kindOf(name: string | undefined): string | undefined {
    return find(presets, (each) => each.name === name)?.namespace;
  }

  const own = placement?.kind ?? kindOf(placement?.preset);

  return preset === placement?.preset ? own : (kindOf(preset) ?? own);
}

// @debt placing a namespace per registration of a preset naming a namespace kind is a model rule batiment's discovery could own
/**
 * Places a top-level namespace for each `environments` registration that no
 * contributed environment names, of the namespace kind its preset or the
 * placement it overrides names.
 *
 * @throws When a registration describes a namespace but places none, or an
 * extension places a namespace of no kind.
 */
export async function readRegisteredPlacements(
  config: ConfigResolver,
  {
    contributed: environments,
    placements: stated,
    presets,
  }: {
    readonly contributed: readonly ContributedEnvironmentEntry[];
    readonly placements: readonly NamespacePlacementEntry[];
    readonly presets: readonly EnvironmentPresetEntry[];
  },
): Promise<readonly NamespacePlacement[]> {
  const registrations = await config.resolve("environments");

  const contributed = new Set(map(environments, ({ entry }) => entry.name));

  const placements = await awaitAll(
    map(registrations, async (registration) => {
      const { name, purpose, debt, contributed: fields = {} } = registration;

      const placement = find(stated, (each) => each.name === name);

      const kind = resolveKind(registration.preset, placement, presets);

      if (placement !== undefined && kind === undefined) {
        throw new Error(
          `The top-level namespace "${name}" an extension places has no namespace kind: state its \`kind\`, or one in its preset "${placement.preset}"`,
        );
      }

      if (contributed.has(name) || kind === undefined) {
        const described = keys({ ...defined({ purpose, debt }), ...fields });

        if (described.length > 0) {
          throw new Error(
            `environments.${name} sets ${join(described, ", ")} for a top-level namespace, which it places none of: its preset "${registration.preset}" names no namespace kind or an environment named ${name} is contributed`,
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
          title: placement?.title,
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
