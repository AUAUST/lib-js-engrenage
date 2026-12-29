import { number, string } from "valibot";
import { describe, expect, expectTypeOf, test } from "vitest";

import {
  declare,
  declareList,
  declareObject,
  declareRecord,
  type OptionSource,
} from "@auaust/nexus/options";
import { sleep, toNumber } from "@auaust/toolkit";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/config/declarers/declareSection.ts";
import { createResolver } from "#foundation/options/factories/createResolver.ts";
import type { Resolver } from "#foundation/options/apis";
import type { Section } from "#foundation/options/ports";
import type { SectionSource } from "#foundation/options/types";

type Host<Sections extends object> = Resolver<undefined, Sections>;

function createSource<Config>(
  sections: Readonly<Record<string, Section<unknown, Config>>>,
): SectionSource<Config> {
  function load(key: string) {
    const section = getOwn(sections, key);

    return section === undefined ? undefined : { input: undefined, section };
  }

  return { load };
}

function createSourceResolver<
  Sections extends object = Readonly<Record<string, unknown>>,
>(
  sections: Readonly<Record<string, Section<unknown, Host<NoInfer<Sections>>>>>,
) {
  return createResolver<undefined, Sections>({}, undefined, {
    sections: createSource(sections),
    owner: { name: "tool" },
    report: ignore,
  });
}

function createLayeredResolver(
  input: Readonly<Record<string, unknown>>,
  layers: readonly OptionSource[],
) {
  const section = declareSection({
    declaration: declareObject({
      b: declare(number(), {
        optional: { value: undefined },
      }),
      c: declare(number(), {
        optional: { value: undefined },
      }),
      list: declareList(string(), {
        optional: { value: [] },
      }),
    }),
    resolve(value: unknown): unknown {
      return value;
    },
  });

  function load(key: string) {
    return toPromise(key === "a" ? { input: "a", section } : undefined);
  }

  return createResolver(input, undefined, {
    sections: { load },
    defaults() {
      return toPromise(layers);
    },
    owner: { name: "tool" },
    report: ignore,
  });
}

function ignore() {}

describe("createResolver", () => {
  test("resolves an option or one of its entries through its reading", async () => {
    const members = declareRecord(
      string(),
      declareObject({
        size: declare(number(), {
          optional: {
            explain: "the base",
            compute({ base }: { readonly base: number }) {
              return base;
            },
          },
        }),
        label: declare(string()),
      }),
    );

    const section = declareSection({
      declaration: members,
      resolve(_input, _config, reading) {
        const size = reading.entry("x").entry("size");

        expectTypeOf<Parameters<typeof size.resolve>[0]>().toEqualTypeOf<{
          readonly base: number;
        }>();

        return {
          set: size.resolve({ base: 1 }),
          unset: reading.entry("y").entry("size").resolve({ base: 1 }),
          whole: reading.resolve({ base: 1 }),
          missing: () => reading.entry("y").entry("label").resolve(undefined),
        };
      },
    });

    const resolver = createResolver<
      undefined,
      { readonly a: Awaited<ReturnType<typeof section.resolve>> }
    >(
      {
        a: {
          x: { size: 2, label: "l" },
        },
      },
      undefined,
      {
        sections: {
          load: () => toPromise({ input: "a", section }),
        },
        owner: {
          name: "tool",
        },
        report: ignore,
      },
    );

    const { missing, ...resolved } = await resolver.resolve("a");

    expect(resolved).toEqual({
      set: 2,
      unset: 1,
      whole: {
        x: { size: 2, label: "l" },
      },
    });

    expect(missing).toThrow("a.y.label is required");
  });

  test("resolves a shared key once for sections reading it in parallel", async () => {
    let calls = 0;

    const base = declareSection({
      async resolve() {
        calls += 1;

        await sleep(0);

        return 1;
      },
    });

    const left = declareSection({
      async resolve(_input, config: Resolver): Promise<number> {
        return toNumber(await config.resolve("base")) + 1;
      },
    });

    const right = declareSection({
      async resolve(_input, config: Resolver): Promise<number> {
        return toNumber(await config.resolve("base")) + 2;
      },
    });

    const { resolve } = createSourceResolver({
      base,
      left,
      right,
    });

    expect(await awaitAll([resolve("left"), resolve("right")])).toEqual([2, 3]);

    expect(calls).toBe(1);
  });

  test("fails with the path of keys depending on each other", async () => {
    const first = declareSection({
      resolve(_input, config: Resolver): Promise<unknown> {
        return config.resolve("second");
      },
    });

    const second = declareSection({
      resolve(_input, config: Resolver): Promise<unknown> {
        return config.resolve("third");
      },
    });

    const third = declareSection({
      resolve(_input, config: Resolver): Promise<unknown> {
        return config.resolve("second");
      },
    });

    const { resolve } = createSourceResolver({
      first,
      second,
      third,
    });

    await expect(resolve("first")).rejects.toThrow(
      "Config keys depend on each other: first -> second -> third -> second",
    );
  });

  test("fails on an unknown key read by a section, naming both", async () => {
    const reader = declareSection({
      resolve(_input, config: Resolver): Promise<unknown> {
        return config.resolve("missing");
      },
    });

    const { resolve } = createSourceResolver({ reader });

    await expect(resolve("reader")).rejects.toThrow(
      'Unknown config key "missing", read by "reader"',
    );
  });

  test("re-resolves a memoized key when a live key it read changes", async () => {
    const versions = {
      a: { content: "a" },
      b: { content: "b" },
    };

    let current = versions.a;

    let calls = 0;

    const live = declareSection({
      live: true,
      resolve() {
        return current;
      },
    });

    const derived = declareSection({
      async resolve(
        _input,
        config: Resolver<unknown, { live: { content: string } }>,
      ): Promise<string> {
        calls += 1;

        return (await config.resolve("live")).content;
      },
    });

    const { resolve } = createSourceResolver<{
      live: { content: string };
      derived: string;
    }>({ live, derived });

    expect(await resolve("derived")).toBe("a");

    current = versions.b;

    expect(await resolve("derived")).toBe("b");
    expect(calls).toBe(2);
  });

  test("keeps a memoized key while the live keys it read resolve to the same object", async () => {
    const file = { content: "a" };

    let calls = 0;

    const live = declareSection({
      live: true,
      resolve() {
        return file;
      },
    });

    const derived = declareSection({
      async resolve(_input, config: Resolver): Promise<unknown> {
        calls += 1;

        return (await config.resolve("live")) === file;
      },
    });

    const { resolve } = createSourceResolver({ live, derived });

    await resolve("derived");

    await resolve("derived");

    expect(calls).toBe(1);
  });

  test("reads the validated input of a key without running its section", async () => {
    let calls = 0;

    const named = declareSection({
      declaration: declare(string(), {
        optional: { value: "fallback" },
      }),
      resolve(input = "fallback"): string {
        calls += 1;

        return input;
      },
    });

    function load(key: string) {
      return toPromise(
        key === "named" ? { input: "name", section: named } : undefined,
      );
    }

    const unset = createResolver({}, undefined, {
      sections: { load },
      owner: { name: "tool" },
      report: ignore,
    });

    const set = createResolver(
      {
        name: "given",
      },
      undefined,
      {
        sections: { load },
        owner: { name: "tool" },
        report: ignore,
      },
    );

    expect(await unset.input("named")).toBeUndefined();

    expect(await set.input("named")).toBe("given");

    expect(calls).toBe(0);
  });

  test("names the source of each input value", async () => {
    const config = createLayeredResolver(
      {
        a: { b: 1 },
      },
      [
        {
          name: "p",
          kind: "default",
          value: {
            a: { c: 2 },
          },
        },
      ],
    );

    expect(await config.origin("a", ["a", "b"])).toEqual({
      kind: "statement",
      source: "config",
    });

    expect(await config.origin("a", ["a", "c"])).toEqual({
      kind: "default",
      source: "p",
    });

    expect(await config.origin("a", ["a", "d"])).toEqual({
      kind: "declaration",
    });
  });

  test("takes the first layer setting a path, under the input's list adjustments", async () => {
    const config = createLayeredResolver(
      {
        a: {
          list: { append: ["input"] },
        },
      },
      [
        {
          name: "first",
          kind: "default",
          value: {
            a: { c: 1, list: ["first"] },
          },
        },
        {
          name: "second",
          kind: "default",
          value: {
            a: { c: 2, list: ["second"] },
          },
        },
      ],
    );

    expect(await config.input("a")).toEqual({
      c: 1,
      list: ["first", "input"],
    });

    expect(await config.origin("a", ["a", "c"])).toEqual({
      kind: "default",
      source: "first",
    });

    expect(await config.origin("a", ["a", "list"])).toEqual({
      kind: "statement",
      source: "config",
    });
  });

  test("reads an input under its former name, refusing other unknown keys", async () => {
    const section = declareSection({
      declaration: declare(string(), {
        optional: { value: "unset" },
        formerNames: ["former"],
      }),
      resolve(value): string | undefined {
        return value;
      },
    });

    function createRenamed(input: Readonly<Record<string, unknown>>) {
      return createResolver(input, undefined, {
        sections: {
          load: () => {
            return { input: "current", section };
          },
        },
        owner: {
          name: "tool",
        },
        report: ignore,
      });
    }

    const config = createRenamed({ former: "given" });

    await expect(config.validate(["current"])).resolves.toBeUndefined();

    expect(await config.resolve("current")).toBe("given");

    await expect(
      createRenamed({ other: "given" }).validate(["current"]),
    ).rejects.toThrow('Unknown key "other"');
  });
});
