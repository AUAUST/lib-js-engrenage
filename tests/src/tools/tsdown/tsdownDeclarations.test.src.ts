import { existsSync } from "node:fs";

import { build } from "tsdown";
import { createProgram, getPreEmitDiagnostics } from "typescript";
import { describe, expect, test } from "vitest";

import { join } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { syncDirectiveBlocks } from "#project/sync/setup/syncDirectiveBlocks.ts";
import { bundlerOptions, packageSubpaths } from "#tests/constants.ts";
import { createTsdownProject } from "#tests/helpers/createTsdownProject.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";
import { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
import { define } from "#workflows/config";

describe("createTsdownConfig declarations", () => {
  test("preserves synced global types in exported declarations", async () => {
    const project = createTsdownProject({
      config: {
        define: {
          values: {
            __NAME__: "package",
            __OPTIONS__: { retries: 3, modes: ["fast", "safe"] },
            __EXACT__: define({ modes: ["fast", "safe"] }, { exact: true }),
            __VERSION__: define("1.2.3", {
              type: "`${number}.${number}.${number}`",
            }),
          },
        },
      },
      compilerOptions: bundlerOptions,
      tsconfig: {
        include: ["src", "env.d.ts"],
      },
      files: {
        "src/index.ts": join(
          [
            "export const name = __NAME__;",
            "export const options = __OPTIONS__;",
            "export const exact = __EXACT__;",
            "export function version() { return __VERSION__; }",
          ],
          "\n",
        ),
      },
    });

    const config = await loadConfig(project.root);

    await syncEnvFile(config);

    await syncDirectiveBlocks(config);

    await config.context.filesystem.flush();

    await build({
      ...(await createTsdownConfig(config, { ci: false })),
      config: false,
      logLevel: "silent",
    });

    const declarations = project
      .read("dist/index.d.mts")
      .replaceAll(/\s+/g, " ");

    expect(declarations).toContain("declare const name: string;");
    expect(declarations).toContain("retries: number;");
    expect(declarations).toContain("modes: string[];");

    expect(declarations).toContain(
      'readonly modes: readonly ["fast", "safe"];',
    );

    expect(declarations).toContain(
      "declare function version(): `${number}.${number}.${number}`;",
    );

    expect(declarations).not.toContain("any");
  });

  test("declares the namespace of an empty module entry", async () => {
    const project = createTsdownProject({
      compilerOptions: {
        ...bundlerOptions,
        ...packageSubpaths,
      },
      tsconfig: {
        include: ["src"],
      },
      files: {
        "src/index.ts": join(
          [
            'export * as empty from "./empty/index.ts";',
            'export * as filled from "./filled/index.ts";',
          ],
          "\n",
        ),
        "src/empty/index.ts": "export {};\n",
        "src/filled/index.ts": "export const value = 1;\n",
      },
    });

    const config = await loadConfig(project.root);

    await build({
      ...(await createTsdownConfig(config, { ci: false })),
      config: false,
      failOnWarn: true,
      logLevel: "silent",
    });

    const program = createProgram([project.resolve("dist/index.d.mts")], {
      noEmit: true,
      strict: true,
    });

    expect(getPreEmitDiagnostics(program)).toEqual([]);
  });

  test("builds no declarations for bin entries", async () => {
    const project = createTsdownProject({
      config: {
        bin: {
          entries: { tool: "bin/tool.ts" },
        },
      },
      compilerOptions: bundlerOptions,
      tsconfig: {
        include: ["src", "bin"],
      },
      files: {
        "src/index.ts": "export const value = 1;\n",
        "bin/tool.ts": "export const tool = 1;\n",
      },
    });

    await build({
      ...(await createTsdownConfig(await loadConfig(project.root), {
        ci: false,
      })),
      config: false,
      logLevel: "silent",
    });

    expect(existsSync(project.resolve("dist/bin/tool.mjs"))).toBe(true);

    expect(existsSync(project.resolve("dist/bin/tool.d.mts"))).toBe(false);

    expect(existsSync(project.resolve("dist/index.d.mts"))).toBe(true);
  });

  test("builds declarations with the src tsconfig on a solution base", async () => {
    const project = createTsdownProject({
      compilerOptions: bundlerOptions,
      tsconfig: {
        files: [],
        references: [
          {
            path: "./src/tsconfig.json",
          },
        ],
      },
      files: {
        "src/tsconfig.json": JSON.stringify({
          extends: "../tsconfig.json",
          compilerOptions: { composite: true, rootDir: ".." },
          include: ["."],
        }),
        "src/index.ts": "export const value = 1;\n",
      },
    });

    const config = await loadConfig(project.root);

    const tsdownConfig = createTsdownConfig(config, {
      ci: false,
    });

    expect((await tsdownConfig).tsconfig).toBe(
      project.resolve("tsconfig.json"),
    );

    expect((await tsdownConfig).dts).toMatchObject({
      tsconfig: project.resolve("src/tsconfig.json"),
    });

    await build({
      ...(await tsdownConfig),
      config: false,
      logLevel: "silent",
    });

    expect(project.read("dist/index.d.mts")).toContain(
      "declare const value = 1;",
    );
  });

  test("leaves the declarations tsconfig unset without a src tsconfig", async () => {
    const project = createTsdownProject({
      config: {
        environments: {
          src: { tsconfig: false },
        },
      },
      compilerOptions: bundlerOptions,
      tsconfig: {
        include: ["src"],
      },
      files: {
        "src/index.ts": "export const value = 1;\n",
      },
    });

    const config = await loadConfig(project.root);

    const tsdownConfig = createTsdownConfig(config, {
      ci: false,
    });

    expect((await tsdownConfig).dts).not.toHaveProperty("tsconfig");

    await build({
      ...(await tsdownConfig),
      config: false,
      logLevel: "silent",
    });

    expect(project.read("dist/index.d.mts")).toContain(
      "declare const value = 1;",
    );
  });
});
