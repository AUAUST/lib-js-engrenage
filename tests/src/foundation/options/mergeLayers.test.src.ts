import { any, array, number, string } from "valibot";
import { describe, expect, test } from "vitest";

import {
  createResolver,
  declare,
  declareList,
  declareObject,
  declareRecord,
  declareSection,
  type Declaration,
} from "#foundation/options";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";

function layer(
  declaration: Declaration<unknown, unknown, unknown>,
  input: unknown,
  ...lower: readonly unknown[]
) {
  const reporter = createTestReporter();

  const section = declareSection({
    declaration,
    resolve(validated) {
      return declaration.resolve(validated, { reporter }, "option");
    },
  });

  return createResolver(
    {
      option: input,
    },
    undefined,
    {
      sections: {
        load() {
          return Promise.resolve({ input: "option", section });
        },
      },
      defaults() {
        return Promise.resolve(
          lower.map((option, index) => {
            return {
              name: `layer ${index}`,
              values: { option },
            };
          }),
        );
      },
      reporter,
    },
  );
}

const list = declareList(string(), {
  optional: { value: ["base"] },
});

describe("layers of an option", () => {
  test("compose list adjustments, dropping lower items a higher one excludes", async () => {
    const config = layer(
      list,
      { append: "b", exclude: ["x"] },
      { prepend: "p", append: ["a", "x"] },
    );

    expect(await config.resolve("option")).toEqual(["p", "base", "a", "b"]);
  });

  test("trace each list item to the layer placing it", async () => {
    const config = layer(list, { append: "app" }, { append: "lower" });

    expect(await config.origin("option", ["option"], "app")).toEqual({
      layer: "input",
    });

    expect(await config.origin("option", ["option"], "lower")).toEqual({
      layer: "default",
      name: "layer 0",
    });

    expect(await config.origin("option", ["option"], "base")).toEqual({
      layer: "declaration",
    });
  });

  test("replace a plain value whole, even one shaped as a list adjustment", async () => {
    const config = layer(declare(any()), { append: ["a"] }, ["lower"]);

    expect(await config.resolve("option")).toEqual({ append: ["a"] });
  });

  test("merge and trace records per key, a key holding a dot included", async () => {
    const config = layer(
      declareRecord(
        string(),
        declareObject({
          x: declare(number(), {
            optional: { value: 0 },
          }),
          y: declare(number(), {
            optional: { value: 0 },
          }),
        }),
      ),
      {
        "a.b": { x: 1 },
      },
      {
        "a.b": { x: 2, y: 2 },
        "c.d": { x: 3 },
      },
    );

    expect(await config.resolve("option")).toEqual({
      "a.b": { x: 1, y: 2 },
      "c.d": { x: 3, y: 0 },
    });

    expect(await config.origin("option", ["option", "a.b", "y"])).toEqual({
      layer: "default",
      name: "layer 0",
    });
  });

  test("lie over an object's own default only when the input leaves it unset", async () => {
    const declaration = declareObject(
      {
        a: declare(number(), {
          optional: { value: 0 },
        }),
        b: declare(array(number()), {
          optional: { value: [] },
        }),
      },
      {
        optional: {
          explain: "computed",
          compute: () => {
            return { a: 1, b: [1] };
          },
        },
      },
    );

    expect(
      await layer(declaration, undefined, { a: 2 }).resolve("option"),
    ).toEqual({ a: 2, b: [1] });

    expect(
      await layer(declaration, { a: 3 }, undefined).resolve("option"),
    ).toEqual({ a: 3, b: [] });
  });
});
