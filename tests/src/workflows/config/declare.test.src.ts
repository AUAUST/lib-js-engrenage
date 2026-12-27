import { describe, expect, test } from "vitest";

import { join } from "@auaust/toolkit/array";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { syncDirectiveBlocks } from "#project/sync/setup/syncDirectiveBlocks.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";
import { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
import { createViteConfig } from "#tools/vite/operations/createViteConfig.ts";
import { declare, define } from "#workflows/config";

function createConfig(input: Record<string, unknown>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "@scope/package", type: "module" }),
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        outDir: "dist",
        paths: { "@scope/package": ["./src/index.ts"] },
      },
    }),
    "src/index.ts": "export {};\n",
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime(input),
    configFile: undefined,
  });

  return { project, config };
}

describe("declare", () => {
  test("declares a global in env.d.ts without passing it to any tool", async () => {
    const { project, config } = createConfig({
      define: {
        values: {
          __NAME__: "package",
          isDev: declare("boolean", {
            description: "Whether Vite runs in development mode.",
          }),
        },
      },
    });

    await syncEnvFile(config);

    await syncDirectiveBlocks(config);

    await config.context.filesystem.flush();

    const tsdownConfig = await createTsdownConfig(config, { ci: false });

    const viteConfig = await createViteConfig(config, { isTesting: false });

    const vitestConfig = await createViteConfig(config, { isTesting: true });

    expect(tsdownConfig.define).toEqual({ __NAME__: '"package"' });

    expect(viteConfig.define).toEqual({ __NAME__: '"package"' });

    expect(vitestConfig.define).toEqual({ __NAME__: '"package"' });

    expect(project.read("src/env.d.ts")).toBe(
      join(
        [
          "// @define",
          "declare const __NAME__: string;",
          "",
          "/** Whether Vite runs in development mode. */",
          "declare const isDev: boolean;",
          "// @end",
          "",
        ],
        "\n",
      ),
    );
  });

  test("rejects a declaration without a type or nested in a value", async () => {
    await expect(async () => {
      return await createConfig({
        define: {
          values: { isDev: declare("") },
        },
      }).config.resolve("define");
    }).rejects.toThrow("valid top-level declaration");

    await expect(async () => {
      return await createConfig({
        define: {
          values: { __FLAGS__: define([declare("boolean")]) },
        },
      }).config.resolve("define");
    }).rejects.toThrow("top-level declaration");
  });
});
