import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { filter, includes, last, map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import { split, startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createEslintConfig, type Options } from "#tools/eslint";

const file = "src/index.ts";

const source = `import { a } from "./values.ts";
import { b } from "./values.ts";

export function read() {
  let value = a + b;

  return value;
}
`;

async function createLinter(choice: string, options?: Options) {
  const { root } = createTemporaryProject({
    "package.json": '{"name":"sample","type":"module"}',
    ".config/engrenage.ts": `export default { extensions: { "@auaust/engrenage": ${choice} } };`,
    "src/values.ts": "export const a = 1;\nexport const b = 2;\n",
    [file]: source,
  });

  return new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(root), options),
  });
}

async function listActiveRules(eslint: ESLint): Promise<string[]> {
  // @debt ESLint types the computed config of a file as `any`
  const { rules } = (await eslint.calculateConfigForFile(file)) as {
    rules: Record<string, [severity: number]>;
  };

  return filter(keys(rules), (rule) => rules[rule]?.[0] !== 0);
}

async function listReports(eslint: ESLint): Promise<(string | null)[]> {
  const [result] = await eslint.lintFiles([file]);

  return map(result?.messages ?? [], ({ ruleId }) => ruleId);
}

describe("engrenage's packs", () => {
  test("report nothing once left out, the upstream rules they replace included", async () => {
    const replaced = [
      "engrenage/no-duplicates",
      "engrenage/prefer-const",
      "import-x/no-duplicates",
      "prefer-const",
    ];

    const taken = await listReports(
      await createLinter("true", { typeAware: false }),
    );

    const refused = await createLinter(
      '{ "eslint.packs": { preferences: false } }',
      { typeAware: false },
    );

    expect(taken).toEqual(expect.arrayContaining(replaced.slice(0, 2)));

    expect(await listReports(refused)).not.toEqual(
      expect.arrayContaining([
        expect.stringMatching(/no-duplicates|prefer-const/),
      ]),
    );

    expect(await listActiveRules(refused)).not.toContain(
      "engrenage/switch-case-braces",
    );
  });

  test("replace each upstream rule a preset turns on", async () => {
    const active = await listActiveRules(await createLinter("true"));

    expect(
      filter(active, (rule) => {
        return (
          !startsWith(rule, "engrenage/") &&
          includes(active, `engrenage/${last(split(rule, "/"))}`)
        );
      }),
    ).toEqual([]);
  });

  test("run no type-aware rule without types, but naming", async () => {
    const active = await listActiveRules(
      await createLinter("true", { typeAware: false }),
    );

    expect(active).toContain("engrenage/naming-convention");
    expect(active).not.toContain("engrenage/await-thenable");
    expect(active).not.toContain("engrenage/prefer-valued-return");
  });
});

describe("runtime `typeof` tests beside toolkit's packs", () => {
  const tests = `export function check(x: unknown, kind: string) {
  return [
    typeof x === "string",
    "function" !== typeof x,
    typeof x === "undefined",
    typeof x === "object",
    typeof x === kind,
  ];
}
`;

  async function listTypeofReports(toolkit: string) {
    const { root } = createTemporaryProject({
      "package.json": '{"name":"sample","type":"module"}',
      ".config/engrenage.ts": `export default { extensions: { "@auaust/toolkit": ${toolkit} } };`,
      "node_modules/@auaust/toolkit/package.json": JSON.stringify({
        name: "@auaust/toolkit",
        type: "module",
        exports: { "./eslint": "./eslint.js" },
      }),
      "node_modules/@auaust/toolkit/eslint.js": `export { default } from ${JSON.stringify(import.meta.resolve("@auaust/toolkit/eslint"))};`,
      [file]: tests,
    });

    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await createEslintConfig(await loadConfig(root), {
        typeAware: false,
      }),
    });

    const [result] = await eslint.lintFiles([file]);

    return map(
      filter(result?.messages ?? [], ({ ruleId }) => {
        return /typeof|type-guard/.test(ruleId ?? "");
      }),
      ({ line, ruleId }) => `${line} ${ruleId}`,
    );
  }

  test("get toolkit's report alone where a guard covers them", async () => {
    expect(await listTypeofReports("true")).toEqual([
      "3 toolkit/prefer-type-guard",
      "4 toolkit/prefer-type-guard",
      "5 toolkit/prefer-type-guard",
      "6 engrenage/no-runtime-typeof",
      "7 engrenage/no-runtime-typeof",
    ]);
  });

  test("get engrenage's where the project leaves toolkit's pack out", async () => {
    expect(
      await listTypeofReports('{ "eslint.packs": { preferences: false } }'),
    ).toEqual([
      "3 engrenage/no-runtime-typeof",
      "4 engrenage/no-runtime-typeof",
      "5 engrenage/no-typeof-undefined",
      "6 engrenage/no-runtime-typeof",
      "7 engrenage/no-runtime-typeof",
    ]);
  });
});
