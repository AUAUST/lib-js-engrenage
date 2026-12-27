import { describe, expect, test } from "vitest";

import { join } from "@auaust/toolkit/array";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { syncDirectiveBlocks } from "#project/sync/setup/syncDirectiveBlocks.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
import { define } from "#workflows/config";

async function createProject(
  input: Record<string, unknown>,
  files: Record<string, string> = {},
) {
  const project = createTemporaryProject({
    "package.json": "{}",
    ...files,
  });

  const config = createProjectConfig({
    root: project.root,
    raw: input,
    configFile: undefined,
  });

  await syncEnvFile(config);

  await syncDirectiveBlocks(config);

  await config.context.filesystem.flush();

  return project;
}

const values = {
  "__DEV__": define(true, {
    description: "Whether the build includes development checks.",
  }),
  "__VERSION__": define("1.0.0", {
    type: "`${number}.${number}.${number}`",
    description: "The package version.\n\nRead from package.json.",
  }),
  "import.meta.env.MODE": "test",
};

describe("syncEnvFile", () => {
  test("appends a declaration block to an existing file and keeps the rest", async () => {
    const project = await createProject(
      {
        define: {
          values,
        },
      },
      {
        "src/env.d.ts": 'declare module "giget" {}\n',
      },
    );

    expect(project.read("src/env.d.ts")).toBe(
      join(
        [
          'declare module "giget" {}',
          "",
          "// @define",
          "/** Whether the build includes development checks. */",
          "declare const __DEV__: boolean;",
          "",
          "/**",
          " * The package version.",
          " *",
          " * Read from package.json.",
          " */",
          "declare const __VERSION__: `${number}.${number}.${number}`;",
          "// @end",
          "",
        ],
        "\n",
      ),
    );
  });

  test("leaves the file alone when types are disabled", async () => {
    const project = await createProject({
      define: {
        types: false,
        values,
      },
    });

    expect(() => {
      return project.read("src/env.d.ts");
    }).toThrow("ENOENT");
  });

  test("declares each workspace's globals in its own declarations file", async () => {
    const project = await createProject(
      {
        define: {
          values: { __ROOT__: true },
        },
        workspaces: {
          globs: {
            app: {
              name: "app",
              define: {
                values: { __APP__: "app" },
              },
            },
          },
        },
      },
      {
        "package.json": JSON.stringify({ name: "root" }),
        "pnpm-workspace.yaml": "packages:\n  - app\n",
        "app/.workspace.json": "{}",
        "app/package.json": JSON.stringify({ name: "app" }),
      },
    );

    expect(project.read("src/env.d.ts")).toBe(
      join(
        ["// @define", "declare const __ROOT__: boolean;", "// @end", ""],
        "\n",
      ),
    );

    expect(project.read("app/src/env.d.ts")).toBe(
      join(
        ["// @define", "declare const __APP__: string;", "// @end", ""],
        "\n",
      ),
    );
  });
});
