import { isBoolean } from "@auaust/toolkit";
import { flatMap, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { entries, getOwn, keys, mapValues } from "@auaust/toolkit/object";

import { everyName } from "#nexus/extensions/constants";
import { listSlotDeclarations } from "#nexus/extensions/utils/listSlotDeclarations.ts";
import type {
  Contribution,
  EntryShape,
  ExtensionChoice,
  ExtensionShape,
  SlotChoice,
  StatedChoice,
} from "#nexus/extensions/types";

type Contributed = Readonly<Record<string, readonly EntryShape[]>>;

type NameScopes = ReadonlyMap<string, string | undefined>;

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

function readSlotChoice(
  choice: SlotChoice | undefined,
  names: EntryNames | undefined,
): boolean | undefined {
  if (choice === undefined || isBoolean(choice)) {
    return choice;
  }

  for (const key of [names?.scoped, names?.name, everyName]) {
    const taken = key === undefined ? undefined : getOwn(choice, key);

    if (taken !== undefined) {
      return taken;
    }
  }
}

function readChoice(
  choice: ExtensionChoice | undefined,
  slot: string,
  names: EntryNames | undefined,
): boolean | undefined {
  if (choice === undefined || isBoolean(choice)) {
    return choice;
  }

  return (
    readSlotChoice(getOwn(choice, slot), names) ??
    readSlotChoice(getOwn(choice, everyName), names)
  );
}

function formatNames(names: readonly string[]): string {
  return isNonEmptyArray(names) ? [...new Set(names)].join(", ") : "none";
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
  { statement, choice }: StatedChoice,
  extensions: readonly ExtensionShape[],
  nameScopes: NameScopes,
): readonly string[] {
  if (isBoolean(choice)) {
    return [];
  }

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

  return flatMap(entries(choice), ([slot, slotChoice]) => {
    const names = offered.get(slot);

    if (slot !== everyName && names === undefined) {
      return [
        `${statement} names the slot "${slot}", which gets no contribution there; slots: ${formatNames([...offered.keys()])}`,
      ];
    }

    if (slotChoice === undefined || isBoolean(slotChoice)) {
      return [];
    }

    const slots = names === undefined ? [...offered.values()] : [names];

    return flatMap(keys(slotChoice), (key) => {
      const finding = key === everyName
        ? undefined
        : checkEntryName(key, slots);

      return finding === undefined
        ? []
        : [`${statement}["${slot}"] names "${key}": ${finding}`];
    });
  });
}

/**
 * Parts from `extensions` the contributions `choices`, by extension name, leave
 * out; an extension's own choice beats that of `*`, and what none covers is taken.
 *
 * @throws {Error} A choice names an extension, slot or entry that does not exist,
 * or an entry by a name several scopes hold.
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
} {
  if (choices.size === 0) {
    return { extensions, leftOut: new Map() };
  }

  const nameScopes: NameScopes = new Map(
    map(listSlotDeclarations(extensions, slotKind), ([slot, declaration]) => {
      return [
        slot,
        "nameScope" in declaration ? declaration.nameScope : undefined,
      ] as const;
    }),
  );

  const findings = flatMap([...choices], ([name, stated]) => {
    const covered = name === everyName
      ? extensions
      : extensions.filter((extension) => extension.name === name);

    return isNonEmptyArray(covered)
      ? checkStatement(stated, covered, nameScopes)
      : [
          `${stated.statement} names no registered extension; extensions: ${formatNames(
            map(extensions, (extension) => {
              return extension.name;
            }),
          )}`,
        ];
  });

  if (isNonEmptyArray(findings)) {
    throw new Error(`Invalid extension choices:\n${findings.join("\n")}`);
  }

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
          const names = readNames(entry, nameScopes.get(slot));

          const taken = (
            readChoice(own, slot, names) ??
            readChoice(shared, slot, names) ??
            true
          );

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
  };
}
