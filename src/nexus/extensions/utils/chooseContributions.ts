import { isBoolean, isPlainObject } from "@auaust/toolkit";
import { flatMap, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { entries, getOwn, keys, mapValues } from "@auaust/toolkit/object";

import { everyName } from "#nexus/extensions/constants";
import { formatNames } from "#nexus/extensions/utils/formatNames.ts";
import { listSlotDeclarations } from "#nexus/extensions/utils/listSlotDeclarations.ts";
import { readChoice } from "#nexus/extensions/utils/readChoice.ts";
import { refuseChoices } from "#nexus/extensions/utils/refuseChoices.ts";
import type {
  Contribution,
  EntryShape,
  ExtensionChoice,
  ExtensionShape,
  StatedChoice,
  UncheckedName,
} from "#nexus/extensions/types";

type Contributed = Readonly<Record<string, readonly EntryShape[]>>;

type NameScopes = ReadonlyMap<string, string | undefined>;

interface Checked {
  readonly findings: readonly string[];
  readonly unchecked: readonly UncheckedName[];
}

interface EntryNames {
  readonly name: string;
  /**
   * `<scope>/<name>`, in a slot scoping names.
   */
  readonly scoped: string | undefined;
}

function readContributed({ contributes = {} }: ExtensionShape): Contributed {
  // @debt `ExtensionShape` types `contributes` as `object`, so its entries are read through a cast
  return contributes as Contributed;
}

function readNames(
  entry: EntryShape,
  nameScope: string | undefined,
): EntryNames | undefined {
  const { name } = entry;

  if (name != null) {
    return {
      name,
      scoped: nameScope === undefined
        ? undefined
        : `${String(Reflect.get(entry, nameScope))}/${name}`,
    };
  }
}

function listKeys(names: EntryNames | undefined): readonly string[] {
  return [names?.scoped, names?.name].filter((name) => name !== undefined);
}

/**
 * Whether the choices leave out all of `slot`, whatever its entries hold.
 */
function refusesSlot(
  choices: readonly (ExtensionChoice | undefined)[],
  slot: string,
): boolean {
  const stated = flatMap(choices, (choice) => {
    return choice === undefined || isBoolean(choice)
      ? [choice]
      : [getOwn(choice, slot), getOwn(choice, everyName)];
  });

  return stated.find((candidate) => candidate !== undefined) === false;
}

function checkEntryName(
  key: string,
  slots: readonly (readonly EntryNames[])[],
): string | undefined {
  const matching = map(slots, (names) => {
    return names.filter(({ name, scoped }) => {
      return name === key || scoped === key;
    });
  });

  if (!matching.some((names) => isNonEmptyArray(names))) {
    const known = flatMap(slots, (names) => {
      return map(names, ({ name, scoped = name }) => {
        return scoped;
      });
    });

    return `no entry has that name; entries: ${formatNames(known)}`;
  }

  for (const names of matching) {
    const scopes = new Set(
      names.some(({ scoped }) => scoped === key)
        ? []
        : flatMap(names, ({ scoped }) => {
            return scoped === undefined ? [] : [scoped];
          }),
    );

    if (scopes.size > 1) {
      return `several entries have that name; write one of: ${formatNames([...scopes])}`;
    }
  }
}

function checkStatement(
  covering: string,
  { statement, choice }: StatedChoice,
  extensions: readonly ExtensionShape[],
  nameScopes: NameScopes,
  loadedSlots: ReadonlySet<string>,
): Checked {
  if (isBoolean(choice)) {
    return { findings: [], unchecked: [] };
  }

  const unchecked: UncheckedName[] = [];

  const contributed = flatMap(extensions, (extension) => {
    return entries(readContributed(extension));
  });

  const offered = new Map(
    [...Map.groupBy(contributed, ([slot]) => slot)].map(([slot, lists]) => {
      const names = flatMap(lists, ([, list]) => {
        return flatMap(list, (entry) => {
          const read = readNames(entry, nameScopes.get(slot));

          return read === undefined ? [] : [read];
        });
      });

      return [slot, names] as const;
    }),
  );

  const findings = flatMap(entries(choice), ([slot, slotChoice]) => {
    const names = offered.get(slot);

    if (slot !== everyName && names === undefined) {
      const named = isPlainObject(slotChoice)
        ? keys(slotChoice).filter((key) => key !== everyName)
        : [];

      const choosing = isNonEmptyArray(named)
        ? ` for ${formatNames(map(named, (key) => `"${key}"`))}`
        : "";

      return [
        `${statement} names the slot "${slot}"${choosing}, which gets no contribution there; slots: ${formatNames([...offered.keys()])}`,
      ];
    }

    if (slotChoice === undefined || isBoolean(slotChoice)) {
      return [];
    }

    const covered = slot === everyName ? [...offered.keys()] : [slot];
    const loaded = covered.filter((name) => loadedSlots.has(name));

    const slots = names === undefined ? [...offered.values()] : [names];

    return flatMap(keys(slotChoice), (key) => {
      const finding = key === everyName
        ? undefined
        : checkEntryName(key, slots);

      if (finding === undefined) {
        return [];
      }

      if (isNonEmptyArray(loaded)) {
        // @debt a name stated under `*` stays unchecked when several slots know their names once loaded, as each is read apart
        if (loaded.length === 1) {
          unchecked.push({
            extension: covering,
            slot: loaded[0],
            name: key,
            statement: `${statement}["${slot}"]`,
          });
        }

        return [];
      }

      return [`${statement}["${slot}"] names "${key}": ${finding}`];
    });
  });

  return { findings, unchecked };
}

/**
 * Parts from `extensions` the contributions `choices`, by extension name, leave
 * out; an extension's own choice beats that of `*`, and what none covers is taken.
 *
 * @throws {Error} A choice names an extension, slot or entry that does not exist,
 * or an entry by a name several scopes hold. Names known only once their entries
 * load are left to `unchecked`, their entries kept unless their whole slot is out.
 */
export function chooseContributions<Extension extends ExtensionShape>(
  extensions: readonly Extension[],
  {
    choices,
    slotKind,
  }: {
    choices: ReadonlyMap<string, StatedChoice>;
    /**
     * The kind of what extensions own that declares slots.
     */
    slotKind: string;
  },
): {
  readonly extensions: readonly Extension[];
  /**
   * The contributions left out, by slot.
   */
  readonly leftOut: ReadonlyMap<
    string,
    readonly Contribution<Extension, EntryShape>[]
  >;
  /**
   * The names stated that only loaded entries can confirm.
   */
  readonly unchecked: readonly UncheckedName[];
} {
  if (choices.size === 0) {
    return {
      extensions,
      leftOut: new Map(),
      unchecked: [],
    };
  }

  const declarations = listSlotDeclarations(extensions, slotKind);

  const loadedSlots = new Set(
    flatMap(declarations, ([slot, declaration]) => {
      return "loadedNames" in declaration && declaration.loadedNames
        ? [slot]
        : [];
    }),
  );

  const nameScopes: NameScopes = new Map(
    map(declarations, ([slot, declaration]) => {
      return [
        slot,
        "nameScope" in declaration ? declaration.nameScope : undefined,
      ] as const;
    }),
  );

  const checked = map([...choices], ([name, stated]): Checked => {
    const covered = name === everyName
      ? extensions
      : extensions.filter((extension) => extension.name === name);

    return isNonEmptyArray(covered)
      ? checkStatement(name, stated, covered, nameScopes, loadedSlots)
      : {
          findings: [
            `${stated.statement} names no registered extension; extensions: ${formatNames(
              map(extensions, (extension) => {
                return extension.name;
              }),
            )}`,
          ],
          unchecked: [],
        };
  });

  const findings = flatMap(checked, (result) => result.findings);

  refuseChoices(findings);

  const shared = choices.get(everyName)?.choice;

  const refused: {
    readonly slot: string;
    readonly contribution: Contribution<Extension, EntryShape>;
  }[] = [];

  const chosen = map(extensions, (extension) => {
    const own = choices.get(extension.name)?.choice;

    if (own === undefined && shared === undefined) {
      return extension;
    }

    const contributes = mapValues(
      readContributed(extension),
      (contributed, slot) => {
        return contributed.filter((entry) => {
          const names = listKeys(readNames(entry, nameScopes.get(slot)));

          const taken = loadedSlots.has(slot)
            ? !refusesSlot([own, shared], slot)
            : ((readChoice(own, slot, names) ?? readChoice(shared, slot, names))
                ?.taken ?? true);

          if (!taken) {
            refused.push({
              slot,
              contribution: { entry, extension },
            });
          }

          return taken;
        });
      },
    );

    return { ...extension, contributes };
  });

  const bySlot = Map.groupBy(refused, ({ slot }) => slot);

  return {
    extensions: chosen,
    leftOut: new Map(
      map([...bySlot], ([slot, contributions]) => {
        return [
          slot,
          map(contributions, ({ contribution }) => contribution),
        ] as const;
      }),
    ),
    unchecked: flatMap(checked, (result) => result.unchecked),
  };
}
