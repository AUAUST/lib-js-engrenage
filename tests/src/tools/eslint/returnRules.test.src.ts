import { ESLint } from "eslint";
import { format } from "prettier";
import { describe, expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";
import { createPrettierConfig } from "#tools/prettier/operations/createPrettierConfig.ts";

const root = getFixture("eslint");

const prettierOptions = await createPrettierConfig(await loadConfig(root));

describe("return and promise rules", () => {
  test("folds a single statement into its bare return and drops useless returns", async () => {
    const eslint = await getFixtureLinter(
      {
        typeAware: false,
      },
      true,
    );

    const shared = `
  if (chance()) {
    log("kept");
    log("too");

    return;
  }

  if (chance()) {
    log("commented");
    // keep this note

    return;
  }

  await task();
}
`;

    const source = `export const state = {
  count: 0,
};

export async function run(task: () => Promise<void>, log: (text: string) => void, chance: () => boolean) {
  if (chance()) {
    await task();

    return;
  }

  if (chance()) {
    state.count = 1;

    return;
  }

  if (chance()) {
    return undefined;
  }
${shared}
export function done(log: () => void) {
  log();

  return;
}

export function tail(ready: boolean, log: () => void) {
  if (ready) {
    log();
    return;
  }
}
`;

    const fixed = `export const state = {
  count: 0,
};

export async function run(task: () => Promise<void>, log: (text: string) => void, chance: () => boolean) {
  if (chance()) {
    return void (await task());
  }

  if (chance()) {
    return void (state.count = 1);
  }

  if (chance()) {
    return;
  }
${shared}
export function done(log: () => void) {
  log();
}

export function tail(ready: boolean, log: () => void) {
  if (ready) {
    log();
  }
}
`;

    const [result] = await eslint.lintText(source, {
      filePath: "src/returns.ts",
    });

    expect(result?.output).toBeDefined();

    const options = { ...prettierOptions, parser: "typescript" };

    expect(await format(result?.output ?? source, options)).toBe(
      await format(fixed, options),
    );

    expect(map(result?.messages ?? [], (message) => message.ruleId)).toEqual([
      "engrenage/prefer-return-void",
    ]);
  });

  test("keeps a catch's only return and every return await inside try", async () => {
    const eslint = await getFixtureLinter({ typeAware: true }, true);

    const [result] = await eslint.lintFiles(["src/catches.ts"]);

    const output = result?.output ?? "";

    expect(output).toContain("} catch {\n    return;\n  }");

    expect(output).toContain("return await (read() as unknown as string);");

    expect(map(result?.messages ?? [], (message) => message.ruleId)).toEqual([
      "engrenage/await-thenable",
    ]);
  });

  test("allows standalone void statements and discarded returned actions", async () => {
    const eslint = await getFixtureLinter({
      recommended: false,
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `declare function call(): void;

declare const value: number;

export function discard() {
  void call();
}

export function inert() {
  return void value;
}

export function returned() {
  return void call();
}

export const handlers = [() => void call()];

declare function refresh(): Promise<void>;

declare const pendingRefresh: Promise<void>;

void refresh();

void pendingRefresh;

export const discarded = void call();
`,
      {
        filePath: "src/voids.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["10:engrenage/void-placement", "27:engrenage/void-placement"]);
  });

  test("awaits possible promises, voids async callbacks and reports misused promises", async () => {
    const source = `declare const maybe: Promise<number> | number;
declare const flag: Promise<boolean>;
declare const listen: (callback: () => void) => void;

export async function run(): Promise<unknown> {
  listen(async () => {
    await maybe;
  });

  const values = await Promise.all([maybe, 1]);

  const plain = await values;

  return flag
    ? {
        ...flag,
        plain,
      }
    : undefined;
}
`;

    const project = createTemporaryProject({
      "package.json": '{ "name": "promises", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          strict: true,
          module: "nodenext",
          target: "esnext",
        },
        include: ["src"],
      }),
      "src/run.ts": source,
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(await loadConfig(project.root)),
    });

    const [result] = await eslint.lintFiles(["src/run.ts"]);

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual([
      "12:engrenage/await-thenable",
      "14:engrenage/no-misused-promises",
      "16:engrenage/no-misused-promises",
    ]);
  });

  describe("engrenage/no-return-undefined", () => {
    test.each([
      [
        "fixes an annotated function",
        'export function f(x: boolean): string | undefined {\n  if (x) {\n    return undefined;\n  }\n\n  return "a";\n}\n',
        'export function f(x: boolean): string | undefined {\n  if (x) {\n    return;\n  }\n\n  return "a";\n}\n',
        1,
      ],
      [
        "leaves an unannotated function to unicorn",
        "export function f() {\n  return undefined;\n}\n",
        undefined,
        0,
      ],
      [
        "leaves a void function to unicorn",
        "export function f(): void {\n  return undefined;\n}\n",
        undefined,
        0,
      ],
      [
        "ignores a shadowed undefined",
        "export function f(undefined: string): string | undefined {\n  return undefined;\n}\n",
        undefined,
        0,
      ],
    ])("%s", async (_name, source, output, count) => {
      if (output !== undefined) {
        const eslint = await getFixtureLinter({ typeAware: false }, true);

        const [result] = await eslint.lintText(source, {
          filePath: "src/returns.ts",
        });

        expect(result?.output).toBe(output);
      }

      const eslintReport = await getFixtureLinter({ typeAware: false });

      const [reported] = await eslintReport.lintText(source, {
        filePath: "src/returns.ts",
      });

      expect(
        filter(reported?.messages, (message) => {
          return message.ruleId === "engrenage/no-return-undefined";
        }),
      ).toHaveLength(count);
    });
  });

  describe("engrenage/prefer-valued-return", () => {
    test("warns on an empty undefined guard before a valued return, and nothing else", async () => {
      const eslint = await getFixtureLinter();

      const [result] = await eslint.lintFiles(["src/valuedReturns.ts"]);

      expect(
        map(
          filter(result?.messages ?? [], (message) => {
            return message.ruleId === "engrenage/prefer-valued-return";
          }),
          (message) => `${message.line}:${message.severity}`,
        ),
      ).toEqual(["2:1", "10:1"]);
    });

    test("wraps the valued return in the negated check without other rules reporting it", async () => {
      const eslint = await getFixtureLinter({}, true);

      const source = `export function guarded(value: string | undefined) {
  if (value === undefined) {
    return;
  }

  return value.length;
}
`;

      const [result] = await eslint.lintText(source, {
        filePath: "src/valuedReturns.ts",
      });

      expect(result?.output)
        .toBe(`export function guarded(value: string | undefined) {
  if (value !== undefined) {
    return value.length;
  }
}
`);

      const [repeated] = await (
        await getFixtureLinter()
      ).lintText(result?.output ?? source, {
        filePath: "src/valuedReturns.ts",
      });

      expect(repeated?.messages).toEqual([]);
    });
  });
});
