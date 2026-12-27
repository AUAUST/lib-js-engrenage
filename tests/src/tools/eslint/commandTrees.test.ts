import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { filter, map } from "@auaust/toolkit/array";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const command = "export default 1;\n";

async function createLinter() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": 'export default { preset: "library" };\n',
    "scripts/codegen/program.ts": "export default 1;\n",
    "scripts/codegen/executable.ts": "await Promise.resolve();\n",
    "scripts/codegen/generate/index.ts": "export default 1;\n",
    "scripts/codegen/actions/apis.ts": command,
    "scripts/codegen/operations/generateThing.ts": "export const generateThing = 1;\n",
    "bin/index.ts": "export default 1;\n",
    "bin/executable.ts": "await Promise.resolve();\n",
    "bin/actions/apis.ts": command,
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root), {
      typeAware: false,
    }),
  });

  return {
    project,
    async lint(filePath: string, source: string) {
      const [result] = await eslint.lintText(source, {
        filePath: project.resolve(filePath),
      });

      return filter(
        map(result?.messages ?? [], ({ ruleId }) => {
          return ruleId;
        }),
        (ruleId) => {
          return (
            ruleId === "batiment/domain-content" ||
            ruleId === "batiment/index-declarations" ||
            ruleId === "batiment/role-exports"
          );
        },
      );
    },
  };
}

describe("command trees", () => {
  test("accept default-exported groups and actions", async () => {
    const { project, lint } = await createLinter();

    const config = await loadConfig(project.root);

    expect((await config.resolve("structure")).scripts?.unclassified).toEqual(
      [],
    );

    for (const file of [
      "scripts/codegen/program.ts",
      "scripts/codegen/generate/index.ts",
      "scripts/codegen/actions/apis.ts",
    ]) {
      expect(await lint(file, command)).toEqual([]);
    }
  });

  test("accept any module beside a group's index", async () => {
    const { lint } = await createLinter();

    for (const file of ["scripts/pnpm.ts", "scripts/codegen/apis.ts"]) {
      expect(await lint(file, "export const apis = 1;\n")).toEqual([]);
    }
  });

  test("hold bin's roles to their contracts", async () => {
    const { lint } = await createLinter();

    expect(await lint("bin/actions/apis.ts", command)).toEqual([]);

    expect(
      await lint("bin/actions/apis.ts", "export const apis = 1;\n"),
    ).toEqual(["batiment/role-exports"]);
  });
});
