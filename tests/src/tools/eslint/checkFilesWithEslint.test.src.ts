import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { checkFilesWithEslint } from "#tools/eslint/operations/checkFilesWithEslint.ts";

async function createLintedProject(eslintConfig: string) {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
    "engrenage.config.ts": "export default {};\n",
    "eslint.config.mjs": eslintConfig,
    "src/fixable.ts": "let a = 1;\nexport { a };\n",
    "src/faulty.ts": "debugger;\n",
  });

  linkPackage("eslint", project.resolve("node_modules/eslint"));

  return { project, config: await loadConfig(project.root) };
}

test("fails only over the errors no fix resolves in the files, writing none", async () => {
  const { project, config } = await createLintedProject(
    'export default [{ files: ["**/*.ts"], rules: { "no-debugger": "error", "prefer-const": "error" } }];\n',
  );

  expect(
    await checkFilesWithEslint(config, {
      files: ["src/fixable.ts"],
      removed: [],
    }),
  ).toMatchObject({ ok: true });

  expect(project.read("src/fixable.ts")).toBe("let a = 1;\nexport { a };\n");

  const { ok, output } = await checkFilesWithEslint(config, {
    files: ["src/faulty.ts", "src/fixable.ts"],
    removed: [],
  });

  expect(ok).toBe(false);
  expect(output).toContain("no-debugger");
});

test("passes when ESLint fails outside the files", async () => {
  const { config } = await createLintedProject('throw new Error("broken");\n');

  expect(
    await checkFilesWithEslint(config, {
      files: ["src/faulty.ts"],
      removed: [],
    }),
  ).toMatchObject({ ok: true });
});
