import { describe, expect, test } from "vitest";

import { createRolePreset, entry } from "@auaust/engrenage/roles";
import { map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const exported = "export const value = 1;\n";

async function createLinter() {
  const views = createRolePreset({ name: "views", file: "*View.tsx" });

  const { lint } = await createProjectLinter(
    `export default { preset: "library", environments: { src: { languages: [{ name: "typescript", options: { tsx: "solid" } }] } }, src: { roles: ${renderCodeRoles(entry(), views())}, structure: { layers: ["project"] } } };\n`,
    {
      "src/project/feature/index.ts": exported,
      "src/project/feature/CardView.tsx": exported,
      "src/project/feature/constants.ts": exported,
      "src/project/feature/utils/format.ts": exported,
      "src/project/other/index.ts": exported,
    },
  );

  return async function lintImports(file: string, source: string) {
    const messages = await lint(
      file,
      (ruleId) => startsWith(ruleId, "batiment/import-"),
      source,
    );

    return map(messages, ({ ruleId, message, fix }) => {
      return {
        ruleId,
        message,
        fix: fix?.text,
      };
    });
  };
}

describe("tsx module imports", () => {
  test("reach a .tsx module's role from a .ts importer, through an alias or a relative path", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/project/other/index.ts",
        'export { value } from "#project/feature/CardView.tsx";\n',
      ),
    ).toEqual([
      expect.objectContaining({ ruleId: "batiment/import-surfaces" }),
    ]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "./CardView";\n',
      ),
    ).toEqual([
      expect.objectContaining({
        ruleId: "batiment/import-specifiers",
        message: expect.stringContaining("#project/feature/CardView.tsx"),
      }),
    ]);
  });

  test("reach a .ts module from a .tsx importer", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/project/feature/CardView.tsx",
        'export { value } from "./utils/format";\n',
      ),
    ).toEqual([
      expect.objectContaining({
        ruleId: "batiment/import-specifiers",
        message: expect.stringContaining("#project/feature/utils/format.ts"),
      }),
    ]);
  });

  test.each([
    ["#project/feature/CardView", "#project/feature/CardView.tsx"],
    ["#project/feature/utils/format.js", "#project/feature/utils/format.ts"],
  ])(
    "name the module file an alias pattern maps %s to",
    async (specifier, fixed) => {
      const lint = await createLinter();

      expect(
        await lint(
          "src/project/feature/index.ts",
          `export { value } from "${specifier}";\n`,
        ),
      ).toContainEqual({
        ruleId: "batiment/import-extensions",
        message: `Import \`${fixed}\`: an \`imports\` pattern adds no extension to \`${specifier}\`.`,
        fix: `"${fixed}"`,
      });
    },
  );

  test.each([
    ["#project/feature/index.ts", "#project/feature"],
    ["#project/feature/constants.ts", "#project/feature/constants"],
  ])("name %s by its exact key", async (specifier, fixed) => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/project/other/index.ts",
        `export { value } from "${specifier}";\n`,
      ),
    ).toContainEqual({
      ruleId: "batiment/import-extensions",
      message: `Import \`${fixed}\`: the \`imports\` key naming \`${specifier}\` exactly.`,
      fix: `"${fixed}"`,
    });
  });
});
