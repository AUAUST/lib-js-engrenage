import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config";
import { createEnvironmentPreset } from "#project/environments";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function createConfig(
  preset: Readonly<Record<string, unknown>>,
  registration: Readonly<Record<string, unknown>> = {},
) {
  return createProjectConfig({
    root: createTemporaryProject().root,
    raw: {
      extensions: [
        {
          name: "worker-fixture",
          contributes: { environmentPresets: [preset] },
        },
      ],
      environments: {
        worker: {
          preset: "worker",
          dirs: ["worker"],
          ...registration,
        },
      },
    },
    configFile: undefined,
  });
}

const worker = createEnvironmentPreset({
  name: "worker",
  execution: {
    globals: "isomorphic",
    syntax: "2026-10",
    module: "esm",
  },
  bundled: true,
});

describe("environments.execution", () => {
  test("takes a contributed preset's execution and bundler pass", async () => {
    const execution = await createConfig(worker).resolve(
      "environments.execution",
    );

    expect(execution.worker).toMatchObject({
      globals: "isomorphic",
      apis: [],
      module: "esm",
      bundled: true,
    });
  });

  test("tunes a preset's fields one by one", async () => {
    const execution = await createConfig(worker, {
      execution: { globals: "node", syntax: 24 },
      bundled: false,
    }).resolve("environments.execution");

    expect(execution.worker).toMatchObject({
      globals: "node",
      module: "esm",
      bundled: false,
      runtime: { kind: "node", major: 24 },
    });
  });

  test("rejects a contributed preset naming an unknown host, by its field", async () => {
    await expect(async () => {
      await createConfig({
        name: "worker",
        execution: { globals: "deno" },
      }).resolve("environments.execution");
    }).rejects.toThrow(/`environmentPresets`.*`execution\.globals`/s);
  });

  describe("option names in messages", () => {
    const environments = {
      crossed: {
        preset: "worker",
        dirs: ["crossed"],
        execution: { globals: "node", syntax: "2026-10" },
      },
    };

    const unset = {
      worker: {
        preset: "worker",
        dirs: ["worker"],
      },
    };

    const unsetWorker = createEnvironmentPreset({
      name: "worker",
      execution: { globals: "isomorphic" },
    });

    function createWorkspaceConfig(
      raw: Readonly<Record<string, unknown>>,
      theme: Readonly<Record<string, unknown>>,
      reporter = createTestReporter(),
    ) {
      return createProjectConfig({
        root: createTemporaryProject({
          "theme/.workspace.json": "{}",
          "theme/package.json": JSON.stringify({ name: "theme" }),
        }).root,
        raw: {
          extensions: [
            {
              name: "worker-fixture",
              contributes: { environmentPresets: [unsetWorker] },
            },
          ],
          workspaces: {
            globs: {
              theme: { name: "theme", ...theme },
            },
          },
          ...raw,
        },
        configFile: undefined,
        reporter,
      });
    }

    test("an error names a workspace's option with its workspace, the root's alone", async () => {
      const theme = await createWorkspaceConfig(
        {},
        { environments },
      ).context.scope("theme");

      await expect(theme.resolve("environments.execution")).rejects.toThrow(
        "environments.crossed.execution.syntax in the workspace theme is the baseline snapshot",
      );

      await expect(
        createWorkspaceConfig({ environments }, {}).resolve(
          "environments.execution",
        ),
      ).rejects.toThrow(
        "environments.crossed.execution.syntax is the baseline snapshot",
      );
    });

    test("a warning names a workspace's option with its workspace", async () => {
      const reporter = createTestReporter();

      const theme = await createWorkspaceConfig(
        {},
        { environments: unset },
        reporter,
      ).context.scope("theme");

      const execution = await theme.resolve("environments.execution");

      expect(execution.worker?.runtime).toBeUndefined();

      expect(JSON.stringify(reporter.warnings)).toContain(
        "environments.worker.execution.syntax in the workspace theme is not set",
      );
    });
  });
});
