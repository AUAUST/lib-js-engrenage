import { describe, expect, test } from "vitest";
import type { Linter } from "eslint";

import { constants, index, utils } from "@auaust/engrenage/roles";
import { from, join, map } from "@auaust/toolkit/array";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";

const file = "src/project/feature/utils/one.ts";
const testFile = "src/project/feature/utils/one.test.ts";

const privateRule = "engrenage/max-private-members";

async function createLinter({
  limits = {},
  rules = {},
}: {
  limits?: Record<string, number>;
  rules?: Linter.RulesRecord;
} = {}) {
  const roles = JSON.stringify([index(), constants(), utils({ rules })]);

  const { lint } = await createProjectLinter(
    `export default { preset: "library", limits: ${JSON.stringify(limits)}, src: { roles: ${roles}, structure: { layers: ["project"] } } };\n`,
    {
      "src/project/feature/index.ts": "export {};\n",
      "src/project/feature/constants.ts": "export {};\n",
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
