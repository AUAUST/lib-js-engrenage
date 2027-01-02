import { describe, expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncCompilerOptions } from "#tests/helpers/syncCompilerOptions.ts";

describe("workspace environment tsconfig fields", () => {
  function createWorkspaceProject(metafile: Record<string, unknown>) {
    const project = createTemporaryProject();

    project.write(
      "theme/package.json",
      JSON.stringify({ name: "theme", type: "module" }),
    );

    project.write("theme/.workspace.json", JSON.stringify(metafile));
    project.write("theme/src/index.ts", "");

    return project;
  }

  const workspaces = {
    globs: {
      theme: { name: "theme" },
    },
  };

  test("leaves out the API groups of the root environment sharing its key", async () => {
    const project = createWorkspaceProject({
      environments: {
        src: {
          execution: { globals: "browser", syntax: "2026-10" },
        },
      },
    });

    const read = await syncCompilerOptions(
      {
        workspaces,
        environments: {
          src: {
            execution: {
              globals: "isomorphic",
              syntax: "2026-10",
              apis: ["timers"],
            },
          },
        },
      },
      project,
    );

    expect(read("src/tsconfig.json").types).toEqual([
      "@auaust/engrenage/apis/timers",
    ]);

    expect(read("theme/src/tsconfig.json").types ?? []).not.toContainEqual(
      expect.stringContaining("@auaust/engrenage/apis/"),
    );
  });

  test("appends the API groups of a root-declared preset the workspace environment selects", async () => {
    const project = createWorkspaceProject({
      environments: {
        src: { preset: "shared" },
      },
    });

    const read = await syncCompilerOptions(
      {
        workspaces,
        extensions: [
          {
            name: "shared-preset-fixture",
            contributes: {
              environmentPresets: [
                {
                  name: "shared",
                  tsconfig: true,
                  languages: ["typescript"],
                  execution: {
                    globals: "isomorphic",
                    module: "esm",
                    syntax: "2026-10",
                    apis: ["timers"],
                  },
                },
              ],
            },
          },
        ],
      },
      project,
    );

    expect(read("theme/src/tsconfig.json").types).toEqual([
      "@auaust/engrenage/apis/timers",
    ]);
  });
});
