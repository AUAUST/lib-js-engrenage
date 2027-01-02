import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";
import type { Maybe } from "@auaust/toolkit/types";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";

describe("type rules", () => {
  test("allows object literal assertions while enforcing as syntax", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `export const empty = {} as { a: number; b: number };

export const partial = {
  a: 1,
} as { a: number; b: number };

export const complete = {
  a: 1,
  b: 2,
} as { a: number; b: number };

export const angled = <{ a: number; b: number }>{
  a: 1,
};
`,
      {
        filePath: "src/assertions.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["12:engrenage/consistent-type-assertions"]);
  });

  test("allows constant conditions, void arguments and await members in test files", async () => {
    const source = `declare const value: Promise<{ length: number }>;
declare function nothing(): void;
declare function check(input: unknown): void;

export async function run(): Promise<number> {
  if (true) {
    check(nothing());
  }

  return (await value).length;
}
`;

    const project = createTemporaryProject({
      "package.json": '{ "name": "tests", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          strict: true,
          module: "nodenext",
          target: "esnext",
        },
        include: ["src", "tests"],
      }),
      "src/run.ts": source,
      "tests/run.test.ts": source,
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(await loadConfig(project.root)),
    });

    const results = await eslint.lintFiles(["src/run.ts", "tests/run.test.ts"]);

    const relaxedRules = new Set<Maybe<string>>([
      "no-constant-condition",
      "engrenage/no-confusing-void-expression",
      "engrenage/no-await-expression-member",
    ]);

    expect(
      map(results, ({ messages }) => {
        return map(
          filter(messages, ({ ruleId }) => relaxedRules.has(ruleId)),
          (message) => {
            return `${message.line}:${message.ruleId}`;
          },
        );
      }),
    ).toEqual([
      [
        "6:no-constant-condition",
        "7:engrenage/no-confusing-void-expression",
        "10:engrenage/no-await-expression-member",
      ],
      [],
    ]);
  });

  test("reports literals widened in the union itself, but not through a referenced type", async () => {
    const eslint = await getFixtureLinter();

    const [result] = await eslint.lintFiles(["src/unions.ts"]);

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["3:engrenage/no-redundant-types"]);
  });

  test("allows type parameters used only in the return type, but not elsewhere", async () => {
    const eslint = await getFixtureLinter();

    const [result] = await eslint.lintFiles(["src/typeParameters.ts"]);

    const messages = filter(result?.messages ?? [], (message) => {
      return message.ruleId === "engrenage/no-unnecessary-type-parameters";
    });

    expect(
      map(messages, (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual([
      "7:engrenage/no-unnecessary-type-parameters",
      "11:engrenage/no-unnecessary-type-parameters",
    ]);
  });
});
