import { format } from "prettier";
import { describe, expect, test } from "vitest";

import { flatMap, map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";
import { createPrettierConfig } from "#tools/prettier/operations/createPrettierConfig.ts";

const root = getFixture("eslint");

const prettierOptions = await createPrettierConfig(await loadConfig(root));

describe("layout rules", () => {
  test("reports unbraced case statements", async () => {
    const source = `export function pick(value: string): number {
  switch (value) {
    case "a":
      return 1;
    default: {
      return 3;
    }
  }
}
`;

    const eslint = await getFixtureLinter({ typeAware: false });

    const [result] = await eslint.lintText(source, {
      filePath: "src/layout.ts",
    });

    expect(map(result?.messages ?? [], ({ ruleId }) => ruleId)).toEqual([
      "engrenage/switch-case-braces",
    ]);
  });

  test("wraps case statements in a block, declarations included", async () => {
    const eslint = await getFixtureLinter(
      {
        typeAware: false,
      },
      true,
    );

    const source = `export function pick(value: string): number {
  switch (value) {
    case "a":
      return 1;

    default:
      const fallback = 2;

      return fallback;
  }
}
`;

    const [result] = await eslint.lintText(source, {
      filePath: "src/cases.ts",
    });

    expect(result?.output).toBe(`export function pick(value: string): number {
  switch (value) {
    case "a": {
      return 1;
    }

    default: {
      const fallback = 2;

      return fallback;
    }
  }
}
`);

    expect(map(result?.messages ?? [], (message) => message.ruleId)).toEqual(
      [],
    );
  });

  test("allows concise arrows returning simple arrays or const literals", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `declare function call(): number;

export const literal = () => "computed" as const;
export const wrapped = (value: number) => [value];
export const asserted = (value: number) => [value, 1] as const;
export const computed = (value: number) => [call(), value];
export const widened = () => "computed" as string;
`,
      {
        filePath: "src/arrows.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual([
      "6:engrenage/no-complex-concise-arrows",
      "7:engrenage/no-complex-concise-arrows",
    ]);
  });

  test("fixes complex concise arrows into padded blocks, nested ones included", async () => {
    const eslint = await getFixtureLinter(
      {
        typeAware: false,
      },
      true,
    );

    const source = `declare function pick(value: number): number;

export const first = 1;
export const choose = (value: number) => (value > 0 ? pick(value) : 0);
export const last = 2;

export const nested = (value: number) =>
  // keeps comments
  ({ pick: () => (value > 1 ? pick(value) : 0) });
`;

    const [result] = await eslint.lintText(source, {
      filePath: "src/arrows.ts",
    });

    expect(result?.messages).toEqual([]);

    const options = { ...prettierOptions, parser: "typescript" };

    expect(await format(result?.output ?? source, options)).toBe(
      `declare function pick(value: number): number;

export const first = 1;

export const choose = (value: number) => {
  return value > 0 ? pick(value) : 0;
};

export const last = 2;

export const nested = (value: number) => {
  return (
    // keeps comments
    {
      pick: () => {
        return value > 1 ? pick(value) : 0;
      },
    }
  );
};
`,
    );
  });

  test("fixes concise arrows Prettier wraps into blocks, one-line ones kept", async () => {
    const eslint = await getFixtureLinter(
      {
        typeAware: false,
      },
      true,
    );

    const source = `declare function describeEntry(name: string, value: number): string;

export const short = (name: string) => describeEntry(name, 1);

export const wrapped = (entries: [string, number][]) =>
  entries.map(([name, value]) => describeEntry(\`\${name}:\`, value));

export const spread = (first: string, second: string) => [
  first,
  second,
  "a long enough literal to break the array across lines",
];
`;

    const [result] = await eslint.lintText(source, {
      filePath: "src/arrows.ts",
    });

    expect(result?.messages).toEqual([]);

    const options = { ...prettierOptions, parser: "typescript" };

    expect(await format(result?.output ?? source, options)).toBe(
      `declare function describeEntry(name: string, value: number): string;

export const short = (name: string) => describeEntry(name, 1);

export const wrapped = (entries: [string, number][]) => {
  return entries.map(([name, value]) => describeEntry(\`\${name}:\`, value));
};

export const spread = (first: string, second: string) => {
  return [
    first,
    second,
    "a long enough literal to break the array across lines",
  ];
};
`,
    );
  });

  test("reports longform properties, leaving quoted keys, shorthand and methods alone", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `const also = true;

export const quoted = {
  "quo:ted": true,
  "also": also,
  method() {
    return also;
  },
  "build:done"() {
    return also;
  },
};

export const mixed = {
  "quo:ted": true,
  plain: also,
};

export const needless = {
  "plain": true,
};

export const longform = {
  also: also,
};
`,
      {
        filePath: "src/objects.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["24:engrenage/object-shorthand"]);
  });

  test("leaves layout rules to Prettier", async () => {
    const configs = await createFixtureConfig(await loadConfig(root), {
      typeAware: false,
    });

    const plugins = flatMap(configs, (config) => keys(config.plugins ?? {}));

    const rules = flatMap(configs, (config) => keys(config.rules ?? {}));

    expect(plugins).not.toContain("@stylistic");
    expect(rules).not.toContain("engrenage/quote-props");
  });

  test("prefers function declarations unless the variable is typed", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `type Callback = () => number;

export const untyped = function untyped(): number {
  return 1;
};

export const annotated: Callback = function annotated(): number {
  return 1;
};

export const asserted = function asserted(): number {
  return 1;
} as Callback;
`,
      {
        filePath: "src/functions.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["3:engrenage/prefer-function-declaration"]);
  });
});
