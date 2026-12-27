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
