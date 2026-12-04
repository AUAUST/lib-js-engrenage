import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { listImportableEnvironments } from "#project/structure/index.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/utils/withSourceRuntime.ts";

function createWorkspace(name: string, dependency: string) {
  return {
    [`packages/${name}/package.json`]: JSON.stringify({
      name,
      type: "module",
      dependencies: { [dependency]: "workspace:*" },
    }),
    [`packages/${name}/.workspace.json`]: JSON.stringify({
      environments: {
        src: {
          execution: { syntax: "2026-10" },
        },
      },
      src: {
        exports: { ".": "src/index.ts" },
      },
    }),
    [`packages/${name}/src/index.ts`]: "export {};\n",
  };
}

describe("listImportableEnvironments", () => {
  test("lists each other's exposed environments for two workspaces depending on each other", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ name: "root", type: "module" }),
      "tsconfig.json": "{}",
      "src/index.ts": "",
      ...createWorkspace("alpha", "beta"),
      ...createWorkspace("beta", "alpha"),
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        workspaces: {
          globs: {
            "packages/*": { name: "{dir}" },
          },
        },
      }),
      configFile: undefined,
    });

    const alpha = await config.context.scope("packages/alpha");

    const beta = await config.context.scope("packages/beta");

    expect(await listImportableEnvironments(alpha, "src")).toEqual([
      { scope: "packages/alpha", environment: "src" },
      { scope: "packages/beta", environment: "src" },
    ]);

    expect(await listImportableEnvironments(beta, "src")).toEqual([
      { scope: "packages/beta", environment: "src" },
      { scope: "packages/alpha", environment: "src" },
    ]);
  });
});
