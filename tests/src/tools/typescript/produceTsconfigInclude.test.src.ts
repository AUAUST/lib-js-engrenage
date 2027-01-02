import { describe, expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { validateConfig } from "#project/config/operations/validateConfig.ts";
import { syncDirectiveBlocks } from "#project/sync/setup/syncDirectiveBlocks.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncPlacedTsconfigs } from "#tests/helpers/syncPlacedTsconfigs.ts";
import { syncProjectTsconfigs } from "#tests/helpers/syncProjectTsconfigs.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
import { define } from "#workflows/config";

const withDist = {
  tests: {
    dist: {
      tsconfig: {},
    },
  },
};

describe("produceTsconfigInclude", () => {
  test("includes the globs of the environment", async () => {
    const read = await syncProjectTsconfigs({});

    expect(read("src/tsconfig.json").include).toEqual(["**/*.ts"]);

    expect(read("bin/tsconfig.json").include).toEqual(["**/*.ts"]);
  });

  test("follows a custom tests.dirs in the tests and dist includes", async () => {
    const read = await syncProjectTsconfigs(
      {
        tests: {
          dirs: ["spec"],
          dist: {
            tsconfig: {},
          },
        },
      },
      {
        "spec/index.ts": "",
      },
    );

    expect(read("spec/tsconfig.json").include).toEqual(["**/*.ts"]);

    expect(read("spec/tsconfig.dist.json").include).toEqual([
      "**/*.test.ts",
      "**/*.test.dist.ts",
      "setup.ts",
      "**/*.d.ts",
    ]);
  });

  test("gives the tooling files their own tsconfig, apart from scripts", async () => {
    const read = await syncProjectTsconfigs(
      {},
      {
        "vite.config.ts": "",
        "scripts/a.ts": "",
        "tooling/b.ts": "",
      },
    );

    expect(read("tooling/tsconfig.json").include).toEqual([
      "../*.config.ts",
      "../.*.ts",
      "../.config/*.ts",
      "**/*.ts",
    ]);

    expect(read("scripts/tsconfig.json").include).toEqual(["**/*.ts"]);
  });

  test("includes the declarations of src in the tests and consumers, never in tests.dist", async () => {
    const read = await syncProjectTsconfigs(
      {
        environments: {
          bin: {
            tsconfig: { path: "config/tsconfig.bin.json" },
          },
        },
        ...withDist,
      },
      {
        "src/env.d.ts": "",
        "src/a/types.d.ts": "",
      },
    );

    expect(read("tests/tsconfig.json").include).toEqual([
      "**/*.ts",
      "../src/env.d.ts",
    ]);

    expect(read("config/tsconfig.bin.json").include).toEqual([
      "../bin/**/*.ts",
      "../src/env.d.ts",
    ]);

    const dist: readonly string[] = read("tests/tsconfig.dist.json").include;

    expect(filter(dist, (glob) => startsWith(glob, "../src/"))).toEqual([]);
  });

  test("adds no entry while src has no declarations file", async () => {
    const read = await syncProjectTsconfigs(withDist);

    expect(read("tests/tsconfig.json").include).toEqual(["**/*.ts"]);

    expect(read("bin/tsconfig.json").include).toEqual(["**/*.ts"]);

    expect(read("tests/tsconfig.dist.json").include).toEqual([
      "**/*.test.ts",
      "**/*.test.dist.ts",
      "setup.ts",
      "**/*.d.ts",
    ]);
  });

  test("includes declarations nested in the tests directories in tests.dist", async () => {
    const read = await syncProjectTsconfigs(withDist, {
      "src/env.d.ts": "",
      "tests/nested/ambient.d.ts": "",
    });

    const include: readonly string[] = read("tests/tsconfig.dist.json").include;

    expect(include).toContain("**/*.d.ts");

    expect(filter(include, (glob) => endsWith(glob, "env.d.ts"))).toEqual([]);
  });

  test("writes the define block into the declarations file of src only", async () => {
    const project = createTemporaryProject({
      "package.json": "{}",
      "src/index.ts": "",
      "tests/index.ts": "",
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        define: {
          types: true,
          values: { __DEV__: define(true) },
        },
      }),
      configFile: undefined,
    });

    await syncEnvFile(config);

    await syncDirectiveBlocks(config);

    await config.context.filesystem.flush();

    expect(project.read("src/env.d.ts")).toContain(
      "// @define\ndeclare const __DEV__: boolean;\n// @end",
    );

    expect(() => project.read("env.d.ts")).toThrow("ENOENT");

    expect(() => project.read("tests/env.d.ts")).toThrow("ENOENT");
  });

  test.each([
    [
      "typescript.envFile",
      {
        typescript: { envFile: "env.d.ts" },
      },
    ],
    [
      "the defines of an environment",
      {
        bin: { defines: true },
      },
    ],
  ])("rejects %s", async (_name, input) => {
    const project = createTemporaryProject({ "package.json": "{}" });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime(input),
      configFile: undefined,
    });

    await expect(validateConfig(config)).rejects.toThrow('Unknown key "');
  });

  test("includes a root global declarations file in every tsconfig once it exists", async () => {
    const read = await syncProjectTsconfigs(withDist, { "global.d.ts": "" });

    expect(read("src/tsconfig.json").include).toContain("../global.d.ts");

    expect(read("tests/tsconfig.json").include).toContain("../global.d.ts");

    expect(read("tests/tsconfig.dist.json").include).toContain(
      "../global.d.ts",
    );

    const without = await syncProjectTsconfigs(withDist);

    for (const file of [
      "src/tsconfig.json",
      "tests/tsconfig.json",
      "tests/tsconfig.dist.json",
    ]) {
      expect(without(file).include).not.toContain("../global.d.ts");
    }
  });

  test("leaves out a .tsx file of an environment selecting TypeScript without a JSX flavour", async () => {
    const listProgramFiles = await syncPlacedTsconfigs(
      {},
      { "src/web/a.tsx": "" },
    );

    expect(listProgramFiles("src/web/tsconfig.json")).toEqual([
      "src/web/app.ts",
      "src/web/pages/home.ts",
    ]);
  });

  test("includes the .tsx files of a JSX flavour and sets its JSX keys", async () => {
    const read = await syncProjectTsconfigs(
      {
        environments: {
          src: {
            languages: [
              {
                name: "typescript",
                options: { tsx: "solid" },
              },
            ],
          },
        },
      },
      {
        "src/a.tsx": "",
      },
    );

    const tsconfig = read("src/tsconfig.json");

    expect(tsconfig.include).toContain("**/*.tsx");

    expect(tsconfig.compilerOptions).toMatchObject({
      jsx: "preserve",
      jsxImportSource: "solid-js",
    });

    expect(read("tests/tsconfig.json").include).not.toContain("**/*.tsx");

    expect(read("tests/tsconfig.json").compilerOptions.jsx).toBe("preserve");
  });

  test("removes the JSX keys of a dropped flavour", async () => {
    const read = await syncProjectTsconfigs(
      {},
      {
        "src/tsconfig.json": '{ "compilerOptions": { "jsx": "preserve", "jsxImportSource": "solid-js" } }',
      },
    );

    expect(read("src/tsconfig.json").compilerOptions).not.toHaveProperty("jsx");

    expect(read("src/tsconfig.json").compilerOptions).not.toHaveProperty(
      "jsxImportSource",
    );
  });

  test("fails on a TSX option naming no JSX flavour", async () => {
    await expect(
      syncProjectTsconfigs({
        environments: {
          src: {
            languages: [
              {
                name: "typescript",
                options: { tsx: true },
              },
            ],
          },
        },
      }),
    ).rejects.toThrow(/"solid" \| "preact"/);
  });

  test("removes an excluded glob", async () => {
    const read = await syncProjectTsconfigs({
      environments: {
        src: {
          languages: [
            {
              name: "typescript",
              options: { moduleExtensions: [".mts", ".cts"] },
            },
          ],
          tsconfig: {
            include: { exclude: ["**/*.cts"] },
          },
        },
      },
    });

    expect(read("src/tsconfig.json").include).toEqual(["**/*.ts", "**/*.mts"]);
  });

  test("excludes fixtures from the tests tsconfig only", async () => {
    const read = await syncProjectTsconfigs({});

    expect(read("tests/tsconfig.json").exclude).toEqual(["**/fixtures/**"]);

    expect(read("src/tsconfig.json").exclude).toBeUndefined();
  });

  test("writes globs relative to a tsconfig in a subdirectory", async () => {
    const read = await syncProjectTsconfigs({
      environments: {
        src: {
          tsconfig: { path: "config/tsconfig.src.json" },
        },
      },
    });

    expect(read("config/tsconfig.src.json").include).toEqual([
      "../src/**/*.ts",
    ]);
  });
});
