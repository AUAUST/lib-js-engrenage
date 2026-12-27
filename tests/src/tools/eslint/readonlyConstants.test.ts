import { ESLint } from "eslint";
import { expect, test } from "vitest";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { constants, entry } from "@auaust/engrenage/roles";
import { map } from "@auaust/toolkit/array";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

test("readonly-constants follows the file of the constants role", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${JSON.stringify([constants({ file: ["consts.ts"] })])} } };\n`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        strict: true,
        noEmit: true,
      },
      include: ["src"],
    }),
    "src/consts.ts": "export const value = 1;\n",
    "src/constants.ts": "export const value = 1;\n",
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root)),
  });

  async function lint(file: string) {
    const [result] = await eslint.lintText("export const list = [1];\n", {
      filePath: project.resolve(file),
    });

    return map(result?.messages ?? [], ({ ruleId }) => ruleId);
  }

  expect(await lint("src/consts.ts")).toContain("batiment/readonly-constants");

  expect(await lint("src/constants.ts")).not.toContain(
    "batiment/readonly-constants",
  );
});

test("readonly-constants accepts frozen values and reports mutable ones", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry())} } };\n`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        strict: true,
        noEmit: true,
      },
      include: ["src"],
    }),
    "src/constants.ts": "export const value = 1;\n",
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root)),
  });

  async function lint(code: string) {
    const [result] = await eslint.lintText(
      `const freeze = <T>(value: T): Readonly<T> => value;\n${code}`,
      { filePath: project.resolve("src/constants.ts") },
    );

    return map(result?.messages ?? [], ({ ruleId }) => ruleId);
  }

  expect(await lint("export const pattern = freeze(/x/);\n")).not.toContain(
    "batiment/readonly-constants",
  );

  expect(await lint("export const pattern = /x/;\n")).toContain(
    "batiment/readonly-constants",
  );

  expect(
    await lint('export const value = freeze({ a: ["x"] } as const);\n'),
  ).not.toContain("batiment/readonly-constants");

  expect(await lint('export const value = freeze({ a: ["x"] });\n')).toContain(
    "batiment/readonly-constants",
  );
});

test("readonly-constants passes over the types a schema states, not its mutable members", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry())} } };\n`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        strict: true,
        noEmit: true,
      },
      include: ["src"],
    }),
    "src/constants.ts": "export const value = 1;\n",
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root)),
  });

  async function lint(type: string) {
    const [result] = await eslint.lintText(
      `type Types = { input: string[]; output: string[] };
interface Schema<Members> {
  readonly "~types"?: Types | undefined;
  readonly "~standard": {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (value: unknown) => unknown;
    readonly types?: Types | undefined;
  };
  readonly members: Members;
}
export const schema = null as unknown as ${type};
`,
      { filePath: project.resolve("src/constants.ts") },
    );

    return map(result?.messages ?? [], ({ ruleId }) => ruleId);
  }

  expect(await lint("Schema<readonly string[]>")).not.toContain(
    "batiment/readonly-constants",
  );

  expect(await lint("Schema<string[]>")).toContain(
    "batiment/readonly-constants",
  );

  expect(await lint("{ readonly types?: string[] }")).toContain(
    "batiment/readonly-constants",
  );
});
