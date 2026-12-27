import { ESLint } from "eslint";
import { expect, test } from "vitest";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { filter, map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

test("tooling imports src internals like scripts do, but never bin", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: { "#project/*": "./src/project/*" },
    }),
    "engrenage.config.ts": 'export default { preset: "library", src: { structure: { layers: ["project"] } }, tooling: { dirs: ["tooling"] } };\n',
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        allowImportingTsExtensions: true,
        noEmit: true,
      },
    }),
    "src/project/feature/index.ts": "export const value = 1;\n",
    "bin/command.ts": "export const command = 1;\n",
    "tooling/index.ts": "export {};\n",
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root), {
      typeAware: false,
    }),
  });

  async function lint(source: string) {
    const [result] = await eslint.lintText(source, {
      filePath: project.resolve("tooling/helper.ts"),
    });

    return filter(
      map(result?.messages ?? [], ({ ruleId }) => {
        return ruleId;
      }),
      (ruleId) => {
        return startsWith(ruleId, "batiment/import-") === true;
      },
    );
  }

  expect(await lint('export { value } from "#project/feature";\n')).toEqual([]);

  expect(
    await lint('export { command } from "../bin/command.ts";\n'),
  ).not.toEqual([]);
});
