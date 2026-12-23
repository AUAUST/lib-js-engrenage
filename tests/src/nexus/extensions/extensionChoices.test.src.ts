import { describe, expect, test } from "vitest";

import { flatMap, map } from "@auaust/toolkit/array";
import { entries, mapValues } from "@auaust/toolkit/object";

import { collectExtensions } from "#nexus/extensions/utils/collectExtensions.ts";
import type {
  EntryShape,
  ExtensionChoice,
  ExtensionShape,
  SlotDeclaration,
} from "#nexus/extensions/types";

interface Scoped extends EntryShape {
  readonly kind?: string;
}

interface TestExtension extends ExtensionShape<
  { readonly slots?: Readonly<Record<string, SlotDeclaration>> },
  Readonly<Record<string, Scoped>>
> {}

const extensions: readonly TestExtension[] = [
  {
    name: "host",
    owns: {
      slots: {
        packs: {},
        texts: { nameScope: "kind" },
        scripts: {},
      },
    },
  },
  {
    name: "a",
    contributes: {
      packs: [{ name: "recommended" }, { name: "preferences" }],
      texts: [
        { kind: "skill", name: "guide" },
        { kind: "agent", name: "guide" },
        { kind: "rule", name: "subject" },
      ],
      scripts: [{}],
    },
  },
  {
    name: "b",
    contributes: {
      packs: [{ name: "extra" }],
    },
  },
];

function choose(
  choices: Readonly<Record<string, ExtensionChoice>>,
  listed = extensions,
) {
  return collectExtensions<TestExtension>(listed, {
    slotKind: "slots",
    isActive: () => true,
    choices: new Map(
      map(entries(choices), ([name, choice]) => {
        return [name, { statement: `extensions["${name}"]`, choice }] as const;
      }),
    ),
  });
}

function taken(
  choices: Readonly<Record<string, ExtensionChoice>>,
): readonly string[] {
  return flatMap(choose(choices).extensions, ({ name, contributes }) => {
    const slots = mapValues(contributes ?? {}, (contributed = [], slot) => {
      return map(contributed, (entry) => {
        return [name, slot, entry.kind, entry.name].filter(Boolean).join(" ");
      });
    });

    return Object.values(slots).flat();
  });
}

function named(
  contributions: ReturnType<ReturnType<typeof choose>["registered"]>,
): readonly string[] {
  return map(contributions, ({ extension, entry }) => {
    return `${extension.name} ${entry.name ?? ""}`;
  });
}

const everything = taken({});

describe("collectExtensions choices", () => {
  test("takes everything without a choice", () => {
    expect(everything).toHaveLength(7);
    expect(taken({ a: true })).toEqual(everything);
  });

  test("takes one slot of a library refusing the others", () => {
    expect(
      taken({
        a: { "*": false, "packs": true },
        b: false,
      }),
    ).toEqual(["a packs recommended", "a packs preferences"]);
  });

  test("takes an entry `*` refuses from the library whose own choice takes it", () => {
    const registry = choose(
      {
        "*": {
          packs: { preferences: false },
        },
        "c": {
          packs: { preferences: true },
        },
      },
      [
        ...extensions,
        {
          name: "c",
          contributes: { packs: [{ name: "preferences" }] },
        },
      ],
    );

    expect(named(registry.registered("packs"))).toEqual([
      "a recommended",
      "b extra",
      "c preferences",
    ]);
  });

  test("puts an entry's choice before its slot's, and its slot's before `*`", () => {
    expect(
      taken({
        "a": {
          "*": { subject: false, recommended: false },
          "packs": { "*": true, "preferences": false },
        },
        "*": false,
      }),
    ).toEqual(["a packs recommended"]);
  });

  test("leaves out an unnamed entry with its slot", () => {
    expect(
      taken({
        a: { scripts: false },
      }),
    ).toEqual(everything.filter((entry) => entry !== "a scripts"));
  });

  test("tells entries sharing a name by their scope", () => {
    expect(
      taken({
        a: {
          texts: { "skill/guide": false },
        },
      }),
    ).toEqual(everything.filter((entry) => entry !== "a texts skill guide"));

    expect(
      taken({
        a: {
          texts: { subject: false },
        },
      }),
    ).toEqual(everything.filter((entry) => entry !== "a texts rule subject"));
  });

  test("keeps what a left-out extension owns", () => {
    const registry = choose({ "*": false });

    expect(registry.extensions[0]?.owns).toBe(extensions[0]?.owns);
    expect(registry.registered("packs")).toEqual([]);

    expect(named(registry.leftOut("packs"))).toEqual([
      "a recommended",
      "a preferences",
      "b extra",
    ]);
  });

  test("reports every choice naming what does not exist, with what it could name", () => {
    expect(() => {
      return choose({
        "c": false,
        "a": {
          pack: false,
          packs: { recomended: false },
          texts: { guide: false },
        },
        "*": {
          "*": { absent: true },
        },
      });
    }).toThrow(
      [
        "Invalid extension choices:",
        'extensions["c"] names no registered extension; extensions: host, a, b',
        'extensions["a"] names the slot "pack", which gets no contribution there; slots: packs, texts, scripts',
        'extensions["a"]["packs"] names "recomended": no entry has that name; entries: recommended, preferences',
        'extensions["a"]["texts"] names "guide": several entries have that name; write one of: skill/guide, agent/guide',
        'extensions["*"]["*"] names "absent": no entry has that name; entries: recommended, preferences, extra, skill/guide, agent/guide, rule/subject',
      ].join("\n"),
    );
  });
});
