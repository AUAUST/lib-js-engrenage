import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";
import { extension } from "#tools/eslint/roles";

const extensionImportsRule = "roles/extension/extension-imports";

async function createLinter(rule = extensionImportsRule) {
  const { lint } = await createProjectLinter(
    `export default { preset: "library", src: { roles: ${renderCodeRoles(extension())}, structure: { layers: ["base", "project", "top"] } } };\n`,
    {
      "package.json": JSON.stringify({
        name: "library",
        type: "module",
        imports: {
          "#constants": "./src/constants.ts",
          "#base/*": "./src/base/*",
          "#project/*": "./src/project/*",
          "#top/*": "./src/top/*",
        },
      }),
      "src/constants.ts": 'export const name = "library";\n',
      "src/base/owner/index.ts": "export {};\n",
      "src/base/owner/constants.ts": 'export const name = "owner";\n',
      "src/base/owner/utils/name.ts": "export function name() {}\n",
      "src/project/feature/index.ts": "export {};\n",
      "src/project/feature/constants.ts": 'export const name = "feature";\n',
      "src/project/feature/extension.ts": "export default {};\n",
      "src/top/tool/index.ts": "export {};\n",
      "src/top/tool/constants.ts": 'export const name = "tool";\n',
    },
  );

  return async (statement: string) => {
    const messages = await lint(
      "src/project/feature/extension.ts",
      rule,
      `${statement}\n\nexport default { name };\n`,
    );

    return map(messages, ({ messageId }) => messageId);
  };
}

describe("extension-imports", () => {
  test("accept types and public constants of any domain or the root", async () => {
    const lint = await createLinter();

    for (const statement of [
      'import { name } from "./constants.ts";',
      'import { name } from "#base/owner/constants.ts";',
      'import { name } from "#constants";',
      'import type { name } from "#base/owner/index.ts";',
    ]) {
      expect(await lint(statement), statement).toEqual([]);
    }
  });

  test("report any other static import", async () => {
    const lint = await createLinter();

    for (const statement of [
      'import { name } from "#base/owner/index.ts";',
      'import { name } from "#base/owner/utils/name.ts";',
      'import { name } from "./utils/name.ts";',
      'import { name } from "eslint/constants";',
      'import { name } from "#missing";',
    ]) {
      expect(await lint(statement), statement).toEqual(["staticImport"]);
    }
  });

  test("report constants loaded from another domain", async () => {
    const lint = await createLinter();

    expect(
      await lint('const name = () => import("#base/owner/constants.ts");'),
    ).toEqual(["foreignImport"]);
  });

  test("leave constants of a higher layer to the boundaries", async () => {
    const lint = await createLinter("batiment/import-surfaces");

    expect(
      await lint('import { name } from "#base/owner/constants.ts";'),
    ).toEqual([]);

    expect(
      await lint('import { name } from "#top/tool/constants.ts";'),
    ).toHaveLength(1);
  });
});
