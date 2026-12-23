import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config";
import { createEnvironmentPreset } from "#project/environments";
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
    }).rejects.toThrow(/"environmentPresets".*at execution\.globals/s);
  });
});
