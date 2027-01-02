import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";

describe("naming rules", () => {
  test("allows unused parameters named to mark intent", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `export function handle(ignored: unknown, unusedEvent: unknown, _index: number) {
  return 1;
}

export function report(value: unknown, unusual: unknown) {
  return value;
}

export function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    return text;
  }
}
`,
      {
        filePath: "src/unused.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual([
      "5:engrenage/no-unused-vars",
      "12:unicorn/prefer-optional-catch-binding",
    ]);
  });

  test("allows __DUNDER__ variables but not lowercase ones", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `export const __APP_VERSION__ = "1.0.0";

export const __dunder__ = true;
`,
      {
        filePath: "src/dunder.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["3:engrenage/naming-convention"]);
  });

  test("renames names to the expected case with their references", async () => {
    const eslint = await getFixtureLinter(
      {
        typeAware: false,
      },
      true,
    );

    const [result] = await eslint.lintText(
      `type item_shape = Record<string, number>;

const MAX_SIZE = 2;

const user_count = MAX_SIZE;

const userCount = 1;

const local_total = MAX_SIZE * userCount;

export const exported_total = local_total;

export const shape: item_shape = {
  MAX_SIZE,
};

export { local_total, user_count };
`,
      {
        filePath: "src/renamed.ts",
      },
    );

    expect(result?.output).toBe(`type ItemShape = Record<string, number>;

const maxSize = 2;

const user_count = maxSize;

const userCount = 1;

const localTotal = maxSize * userCount;

export const exported_total = localTotal;

export const shape: ItemShape = {
  MAX_SIZE: maxSize,
};

export { localTotal as local_total, user_count };
`);
  });
});
