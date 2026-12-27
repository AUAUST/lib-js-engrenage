import { spawnSync } from "node:child_process";
import { mkdirSync, symlinkSync } from "node:fs";
import { createRequire } from "node:module";

import { build } from "tsdown";
import { describe, expect, test, vi } from "vitest";

import { join } from "@auaust/toolkit/array";

import { selectEsLibraries } from "#project/baseline/utils/selectEsLibraries.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";

vi.setConfig({ testTimeout: measuredTimeout({ secondsAlone: 2.2 }) });

const require = createRequire(import.meta.url);

const tsc = require.resolve("typescript/lib/tsc.js");

function runTsc(project: string): string {
  return spawnSync(process.execPath, [tsc, "-p", project], {
    encoding: "utf-8",
  }).stdout;
}

function link(project: { resolve(path: string): string }) {
  mkdirSync(project.resolve("node_modules/@auaust"), {
    recursive: true,
  });

  linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));
}

async function buildLibrary() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@scope/library",
      version: "1.0.0",
      type: "module",
      exports: {
        ".": {
          types: "./dist/index.d.mts",
          default: "./dist/index.mjs",
        },
      },
    }),
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        outDir: "dist",
        rootDir: ".",
        target: "ESNext",
        module: "ESNext",
        moduleResolution: "Bundler",
        strict: true,
        declaration: true,
        lib: selectEsLibraries("2026-11"),
        types: [
          "@auaust/engrenage/apis/disposable",
          "@auaust/engrenage/apis/float16",
        ],
        paths: { "@scope/library": ["./src/index.ts"] },
      },
      include: ["src"],
    }),
    "src/index.ts": join(
      [
        "export interface Resource {",
        "  [Symbol.dispose](): void;",
        "}",
        "export const round = (value: number) => Math.f16round(value);",
      ],
      "\n",
    ),
  });

  link(project);

  mockCwd(project.root);

  const reporter = createTestReporter();

  const config = await loadConfig(project.root, { reporter });

  await build({
    ...(await createTsdownConfig(config, { ci: false })),
    config: false,
    logLevel: "silent",
  });

  return { library: project, reporter };
}

function createConsumer(
  library: { resolve(path: string): string },
  library_: string,
  source: string,
) {
  const consumer = createTemporaryProject({
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        lib: [library_],
        target: "ESNext",
        module: "ESNext",
        moduleResolution: "Bundler",
        strict: true,
        skipLibCheck: false,
        noEmit: true,
        types: [],
      },
      files: ["index.ts"],
    }),
    "index.ts": source,
  });

  mkdirSync(consumer.resolve("node_modules/@scope"), {
    recursive: true,
  });

  symlinkSync(
    library.resolve(""),
    consumer.resolve("node_modules/@scope/library"),
  );

  return consumer;
}

describe("api groups of a library", () => {
  test("never reach its published declarations nor its consumers", async () => {
    const { library, reporter } = await buildLibrary();

    expect(reporter.warnings).toContainEqual(
      expect.stringContaining("environments.src.execution.syntax is not set"),
    );

    expect(runTsc(library.root)).toBe("");

    const declarations = library.read("dist/index.d.mts");

    expect(declarations).not.toContain("@auaust/engrenage/apis/");
    expect(declarations).not.toContain("declare global");

    expect(declarations).not.toMatch(
      /(?:interface|class) (?:Disposable|SymbolConstructor|Float16Array)\b/,
    );

    const modern = createConsumer(
      library,
      "ESNext",
      join(
        [
          'import type { Resource } from "@scope/library";',
          "export const key: keyof Resource = Symbol.dispose;",
          "export const same: Disposable = {} as Resource;",
        ],
        "\n",
      ),
    );

    expect(runTsc(modern.root)).toBe("");

    const legacy = createConsumer(
      library,
      "ES2023",
      join(
        [
          'import "@scope/library";',
          "export const key = Symbol.dispose;",
          "export const value: Disposable | undefined = undefined;",
          "export const rounded = Math.f16round(1);",
        ],
        "\n",
      ),
    );

    const output = runTsc(legacy.root);

    expect(output).toContain("TS2550");
    expect(output).toContain("TS2304");
  });
});
