import { symlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, test, vi } from "vitest";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { captureBinaryOutput } from "#tests/helpers/captureBinaryOutput.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

import engrenage from "#bin/engrenage";

vi.mock(import("node:child_process"), { spy: true });

const repositoryModules = fileURLToPath(
  new URL("../../../../node_modules", import.meta.url),
);

const importExtensions = { allowImportingTsExtensions: true, noEmit: true };

async function syncProject(input: Record<string, unknown>, testSource = "") {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module"}',
    "src/index.ts": "export const value: number = 1;\n",
    "tests/index.ts": testSource,
    "bin/index.ts": "",
    "scripts/index.ts": "",
    "tsconfig.json": "{}",
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime(input),
    configFile: undefined,
  });

  await syncTsconfigFiles(config);

  await config.context.filesystem.flush();

  return {
    project,
    read: (file: string) => JSON.parse(project.read(file)),
  };
}

describe("solution tsconfig", () => {
  test("references the owned environments that are checked", async () => {
    const { read } = await syncProject({});

    expect(read("tsconfig.json").files).toEqual([]);

    expect(read("tsconfig.json").references).toEqual([
      { path: "./src/tsconfig.json" },
      { path: "./tests/tsconfig.json" },
      { path: "./bin/tsconfig.json" },
      { path: "./scripts/tsconfig.json" },
    ]);
  });

  test("skips an environment with check false", async () => {
    const { read } = await syncProject({
      environments: {
        tests: {
          tsconfig: { check: false },
        },
      },
    });

    expect(read("tsconfig.json").references).toEqual([
      { path: "./src/tsconfig.json" },
      { path: "./bin/tsconfig.json" },
      { path: "./scripts/tsconfig.json" },
    ]);
  });

  test("never references the tests.dist variant", async () => {
    const { read } = await syncProject({
      tests: {
        dist: {
          tsconfig: {},
        },
      },
    });

    expect(JSON.stringify(read("tsconfig.json").references)).not.toContain(
      "dist",
    );
  });
});

describe("tsconfig build info", () => {
  test("goes to the typescript cache named after the tsconfig", async () => {
    const { read } = await syncProject({
      tests: {
        dist: {
          tsconfig: {},
        },
      },
    });

    expect(read("src/tsconfig.json").compilerOptions.tsBuildInfoFile).toBe(
      "../node_modules/.cache/typescript/tsconfig.src.tsbuildinfo",
    );

    expect(
      read("tests/tsconfig.dist.json").compilerOptions.tsBuildInfoFile,
    ).toBe("../node_modules/.cache/typescript/tsconfig.tests.dist.tsbuildinfo");

    expect(read("tsconfig.json").compilerOptions).toEqual(importExtensions);
  });

  test("enables incremental checks beside the build info", async () => {
    const { read } = await syncProject({});

    expect(read("src/tsconfig.json").compilerOptions.incremental).toBe(true);

    expect(read("tsconfig.json").compilerOptions).toEqual(importExtensions);
  });

  test("follows a custom cache.dir", async () => {
    const { read } = await syncProject({
      cache: { dir: ".cache" },
    });

    expect(read("bin/tsconfig.json").compilerOptions.tsBuildInfoFile).toBe(
      "../.cache/typescript/tsconfig.bin.tsbuildinfo",
    );
  });

  test("is relative to a tsconfig in a subdirectory", async () => {
    const { read } = await syncProject({
      environments: {
        src: {
          tsconfig: { path: "config/tsconfig.src.json" },
        },
      },
    });

    expect(
      read("config/tsconfig.src.json").compilerOptions.tsBuildInfoFile,
    ).toBe("../node_modules/.cache/typescript/tsconfig.src.tsbuildinfo");
  });
});

describe("tests.dist skipLibCheck", () => {
  test("is false in the variant only", async () => {
    const { read } = await syncProject({
      tests: {
        dist: {
          tsconfig: {},
        },
      },
    });

    expect(read("tests/tsconfig.dist.json").compilerOptions.skipLibCheck).toBe(
      false,
    );

    expect(
      read("tests/tsconfig.json").compilerOptions.skipLibCheck,
    ).toBeUndefined();
  });
});

describe(
  "engrenage typecheck on a synced project",
  { timeout: binaryTimeout },
  () => {
    const options = {
      strict: true,
      module: "ESNext",
      moduleResolution: "Bundler",
      allowImportingTsExtensions: true,
      noEmit: true,
    };

    const input = {
      cache: {
        dir: ".cache",
      },
      typescript: {
        tsconfig: { extends: false, compilerOptions: options },
      },
    };

    async function typecheck(testSource: string) {
      const { project } = await syncProject(input, testSource);

      symlinkSync(repositoryModules, project.resolve("node_modules"));
      mockCwd(project.root);

      await runDefinition(engrenage, "tsc");
    }

    test("passes when every referenced environment checks", async () => {
      await typecheck(
        'import { value } from "../src/index.ts";\n\nexport const number: number = value;\n',
      );

      expect(process.exitCode ?? 0).toBe(0);
    });

    test("fails on a type error in a test", async () => {
      const output = await captureBinaryOutput();

      await typecheck(
        'import { value } from "../src/index.ts";\n\nexport const text: string = value;\n',
      );

      expect(process.exitCode).not.toBe(0);

      expect(output()).toContain("tests/index.ts(3,14): error TS2322");
    });
  },
);
