import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

async function createEntities() {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "engrenage.config.ts": `export default {
      preset: "library",
      reference: { structure: { purpose: "Outside platforms." } },
      tooling: { structure: { purpose: "The config." } },
      bin: { roles: [{ name: "tables", file: "*Table.ts" }] },
    };\n`,
    "src/tsconfig.json": "{}",
    "tests/tsconfig.json": "{}",
    "tests/tsconfig.dist.json": "{}",
    "bin/tsconfig.json": "{}",
    "bin/batiment/index.ts": "",
    "bin/batiment/builtins.ts": "",
    "bin/batiment/colorTable.ts": "",
    "bin/batiment/data.json": "{}",
    "scripts/tsconfig.json": "{}",
    "scripts/codegen/program.ts": "",
    "scripts/codegen/executable.ts": "",
    "scripts/codegen/apis.ts": "",
    "scripts/codegen/actions/run.ts": "",
    "tooling/tsconfig.json": "{}",
    "reference/shopify/themes.md": "# Themes\n",
  });

  const config = await loadConfig(project.root);

  return config.resolve("entities");
}

describe("file roles", () => {
  test("classify every file engrenage writes or accepts", async () => {
    const entities = await createEntities();

    for (const [file, role] of [
      ["src/tsconfig.json", "tsconfig"],
      ["tests/tsconfig.json", "tsconfig"],
      ["tests/tsconfig.dist.json", "tsconfig"],
      ["bin/tsconfig.json", "tsconfig"],
      ["bin/batiment/index.ts", "index"],
      ["bin/batiment/builtins.ts", "commands"],
      ["bin/batiment/colorTable.ts", "tables"],
      ["bin/batiment/data.json", undefined],
      ["scripts/tsconfig.json", "tsconfig"],
      ["scripts/codegen/program.ts", "program"],
      ["scripts/codegen/executable.ts", "executable"],
      ["scripts/codegen/apis.ts", "commands"],
      ["tooling/tsconfig.json", "tsconfig"],
      ["reference/shopify/themes.md", "documents"],
    ] as const) {
      expect([file, entities.entityOf(file)?.fileRole]).toEqual([file, role]);
    }

    expect(entities.entityOf("scripts/codegen/actions/run.ts")?.role).toBe(
      "actions",
    );
  });

  test("leave command modules unbound by a role", async () => {
    const entities = await createEntities();

    expect(entities.entityOf("scripts/codegen/apis.ts")).toMatchObject({
      role: undefined,
      contract: undefined,
    });
  });
});
