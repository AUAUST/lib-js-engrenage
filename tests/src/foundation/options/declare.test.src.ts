import { toJsonSchema } from "@valibot/to-json-schema";
import {
  array,
  boolean,
  maxValue,
  number,
  pipe,
  record,
  safeParse,
  string,
} from "valibot";
import { describe, expect, expectTypeOf, test } from "vitest";

import { declare } from "#foundation/options/config/declarers/declare.ts";
import { declareObject } from "#foundation/options/config/declarers/declareObject.ts";
import { declareRecord } from "#foundation/options/config/declarers/declareRecord.ts";
import { declareReference } from "#foundation/options/config/declarers/declareReference.ts";
import { gitSchema } from "#tools/git/config/schemas/gitSchema.ts";

describe("declare", () => {
  test("fills defaults, rejects invalid input and describes the default", () => {
    const context = undefined;

    expect(gitSchema.resolve(undefined, context, "git").gitignore).toEqual({
      file: ".gitignore",
      configured: false,
    });

    expect(gitSchema.resolve({ gitignore: "x" }, context, "git")).toEqual({
      gitignore: { file: "x", configured: true },
      local: { gitignore: true, files: undefined },
    });

    expect(safeParse(gitSchema.schema, { gitignore: 1 }).success).toBe(false);

    expect(safeParse(gitSchema.schema, { other: 1 }).success).toBe(false);

    expect(
      JSON.stringify(toJsonSchema(gitSchema.schema, { errorMode: "ignore" })),
    ).toContain("@default `.gitignore`");
  });

  test("computes a default from the context and explains it", () => {
    const section = declareObject(
      {
        typed: declare(boolean(), {
          description: "Typed.",
          optional: {
            explain: "`other.flag`",
            compute(context: { flag: boolean }) {
              return context.flag;
            },
          },
        }),
      },
      {
        optional: true,
        disable: {
          value: { typed: false },
        },
      },
    );

    expect(section.resolve(undefined, { flag: true }, "s")).toMatchObject({
      typed: true,
      enabled: true,
    });

    expect(section.resolve({ typed: false }, { flag: true }, "s").typed).toBe(
      false,
    );

    expect(section.resolve(false, { flag: true }, "s")).toEqual({
      typed: false,
      enabled: false,
    });

    expect(
      JSON.stringify(toJsonSchema(section.schema, { errorMode: "ignore" })),
    ).toContain("Typed.\\n@default `other.flag`");
  });

  test("requires the contexts of its entries and of its own default", () => {
    const section = declareObject(
      {
        plain: declare(boolean()),
        flagged: declare(boolean(), {
          optional: {
            explain: "`flag`",
            compute(context: { readonly flag: boolean }) {
              return context.flag;
            },
          },
        }),
      },
      {
        optional: {
          explain: "`enabled`",
          compute(context: { readonly enabled: boolean }) {
            return context.enabled ? { plain: true } : false;
          },
        },
        disable: {
          value: { flagged: false },
        },
      },
    );

    expectTypeOf(section.resolve)
      .parameter(1)
      .toEqualTypeOf<
        { readonly flag: boolean } & { readonly enabled: boolean }
      >();
  });

  test("requires no context when no entry reads one", () => {
    const section = declareObject({
      plain: declare(boolean()),
    });

    expectTypeOf(section.resolve).parameter(1).toBeUnknown();
  });

  test("infers no context for an entry declared in place", () => {
    const section = declareObject({
      plain: declare(boolean()),
      members: declareRecord(string(), declare(string())),
      reference: declareReference(() => declare(boolean())),
    });

    expectTypeOf(section.entries.plain.resolve).parameter(1).toBeUnknown();
    expectTypeOf(section.entries.members.resolve).parameter(1).toBeUnknown();
    expectTypeOf(section.entries.reference.resolve).parameter(1).toBeUnknown();
  });

  test("widens an empty default to the option's own type", () => {
    const labels = declare(record(string(), number()), {
      optional: {
        value: {},
      },
    });

    const merged = declare(record(string(), number()), {
      optional: {
        value: {},
      },
      adjust(input, fallback) {
        return { ...fallback(), ...input };
      },
    });

    const names = declare(array(string()), {
      optional: { value: [] },
    });

    const disabled = declare(string(), {
      optional: { value: [] },
    });

    expectTypeOf(labels.resolve({}, undefined, "o").a).toEqualTypeOf<number>();

    expectTypeOf(merged.resolve({}, undefined, "o").a).toEqualTypeOf<number>();

    expectTypeOf(names.resolve([], undefined, "o")).toExtend<
      readonly string[]
    >();

    expectTypeOf(names.resolve([], undefined, "o")[0]).toEqualTypeOf<string>();

    expectTypeOf(disabled.resolve("", undefined, "o")).toEqualTypeOf<
      string | readonly []
    >();
  });

  test("validates with the schema narrowed by the context", () => {
    const limited = declare(number(), {
      schema: (context: { max: number }) => {
        return pipe(number(), maxValue(context.max));
      },
      optional: { value: 1 },
    });

    expect(limited.resolve(5, { max: 9 }, "n")).toBe(5);

    expect(() => limited.resolve(5, { max: 3 }, "n")).toThrow("Invalid n");
  });
});

describe("declareRecord", () => {
  test("checks the resolved record with `assertResolved`", () => {
    const seen: unknown[] = [];

    const lengths = declareRecord(
      string(),
      declare(string(), {
        optional: { value: 0 },
        adjust(input) {
          return input.length;
        },
      }),
      {
        assertResolved(output, path) {
          seen.push(output);

          if (output.b === 0) {
            throw new Error(`${path}.b must not be empty`);
          }
        },
      },
    );

    expect(lengths.resolve({ a: "xy" }, undefined, "r")).toEqual({ a: 2 });

    expect(seen).toEqual([{ a: 2 }]);

    expect(() => lengths.resolve({ b: "" }, undefined, "r")).toThrow(
      "r.b must not be empty",
    );
  });
});
