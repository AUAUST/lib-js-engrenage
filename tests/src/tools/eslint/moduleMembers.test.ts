import { describe, expect, test } from "vitest";
import type { Linter } from "eslint";

import { constants, index, utils } from "@auaust/engrenage/roles";
import { from, join, map } from "@auaust/toolkit/array";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";

const file = "src/project/feature/utils/one.ts";
const testFile = "src/project/feature/utils/one.test.ts";

const constantsFile = "src/project/feature/constants.ts";

const forbiddenRule = "engrenage/forbidden-members";
const privateRule = "engrenage/max-private-members";

async function createLinter({
  limits = {},
  constantsRules = {},
  rules = {},
}: {
  limits?: Record<string, number>;
  constantsRules?: Linter.RulesRecord;
  rules?: Linter.RulesRecord;
} = {}) {
  const roles = JSON.stringify([
    index(),
    constants({ rules: constantsRules }),
    utils({ rules }),
  ]);

  const { lint } = await createProjectLinter(
    `export default { preset: "library", limits: ${JSON.stringify(limits)}, src: { roles: ${roles}, structure: { layers: ["project"] } } };\n`,
    {
      "src/project/feature/index.ts": "export {};\n",
      [constantsFile]: "export {};\n",
      [file]: "export {};\n",
      [testFile]: "export {};\n",
    },
  );

  return async (filePath: string, ruleId: string, source: string) => {
    return map(await lint(filePath, ruleId, source), ({ message }) => message);
  };
}

function declareFunctions(count: number): string {
  return `${join(
    map(from({ length: count }), (_, position) => {
      return `function helper${position}() {}`;
    }),
    "\n",
  )}\nexport {};\n`;
}

describe("max-private-members", () => {
  test("reports a module over 5 private functions, naming the count and the cap, tests aside", async () => {
    const lint = await createLinter();

    expect(await lint(file, privateRule, declareFunctions(5))).toEqual([]);

    expect(await lint(file, privateRule, declareFunctions(6))).toEqual([
      "This module declares 6 private functions, over the 5 allowed. Move concrete helpers to `utils`.",
    ]);

    expect(await lint(testFile, privateRule, declareFunctions(6))).toEqual([]);
  });

  test("counts no member exported by a separate statement, and an overloaded function once", async () => {
    const lint = await createLinter({
      limits: { privateFunctions: 0 },
    });

    expect(
      await lint(
        file,
        privateRule,
        "function named() {}\nconst main = () => 1;\nexport { named };\nexport default main;\n",
      ),
    ).toEqual([]);

    expect(
      await lint(
        file,
        privateRule,
        "function read(value: string): string;\nfunction read(value: number): number;\nfunction read(value: unknown) { return value; }\nexport const one = read(1);\n",
      ),
    ).toEqual([
      "This module declares 1 private function, over the 0 allowed. Move concrete helpers to `utils`.",
    ]);
  });

  test("takes a role's figure in its files alone, keeping the default of the kinds it leaves out", async () => {
    const lint = await createLinter({
      rules: { [privateRule]: ["error", { functions: 6, types: 0 }] },
    });

    expect(await lint(file, privateRule, declareFunctions(6))).toEqual([]);

    expect(
      await lint(
        file,
        privateRule,
        "type One = 1;\nexport const one: One = 1;\n",
      ),
    ).toHaveLength(1);

    expect(
      await lint(
        "src/project/feature/index.ts",
        privateRule,
        declareFunctions(6),
      ),
    ).toHaveLength(1);
  });
});

describe("forbidden-members", () => {
  test("reports each function and class of a constants module, exported or not, naming the role", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        constantsFile,
        forbiddenRule,
        "export const read = () => 1;\nclass Store {}\nconst Cache = class {};\nexport const one = 1;\ntype One = 1;\n",
      ),
    ).toEqual([
      "This module declares the function `read`, not allowed in the `constants` role. Move it out of this file.",
      "This module declares the class `Store`, not allowed in the `constants` role. Move it out of this file.",
      "This module declares the class `Cache`, not allowed in the `constants` role. Move it out of this file.",
    ]);
  });

  test("allows a constant composed with a callback or holding a function in its data", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        constantsFile,
        forbiddenRule,
        "export const names = map(entries(verbs), ([verb]) => verb);\nexport const slot = { upgrade: () => 1 };\n",
      ),
    ).toEqual([]);
  });

  test("sorts every variable that is no constant function or class, and enums, into values", async () => {
    const lint = await createLinter({
      rules: { [forbiddenRule]: ["error", { kinds: ["values"] }] },
    });

    const messages = await lint(
      file,
      forbiddenRule,
      "const { one, two: [three] } = read();\nlet four = () => 4;\nenum Five {}\nconst six = (() => 6) satisfies unknown;\nfunction read() {}\nclass Seven {}\nexport {};\n",
    );

    expect(
      map(messages, (message) => {
        return /the value `(\w+)`/.exec(message)?.[1];
      }),
    ).toEqual(["one", "three", "four", "Five"]);
  });

  test("names an anonymous default export `default`", async () => {
    const lint = await createLinter();

    expect(
      await lint(constantsFile, forbiddenRule, "export default () => 1;\n"),
    ).toEqual([
      "This module declares the function `default`, not allowed in the `constants` role. Move it out of this file.",
    ]);
  });

  test("forbids in each role the kinds the project names, none by default", async () => {
    const source = "export const read = () => 1;\nexport type One = 1;\n";

    const lint = await createLinter({
      constantsRules: { [forbiddenRule]: "off" },
      rules: { [forbiddenRule]: ["error", { kinds: ["types"] }] },
    });

    expect(await lint(constantsFile, forbiddenRule, source)).toEqual([]);

    expect(await lint(file, forbiddenRule, source)).toEqual([
      "This module declares the type `One`, not allowed in the `utils` role. Move it out of this file.",
    ]);

    expect(
      await lint("src/project/feature/index.ts", forbiddenRule, source),
    ).toEqual([]);
  });
});
