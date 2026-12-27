import { join } from "node:path";

import {
  flattenDiagnosticMessageText,
  getParsedCommandLineOfConfigFile,
  sys,
} from "typescript";
import { describe, expect, test } from "vitest";

import { filter, map, toSorted } from "@auaust/toolkit/array";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { validateConfig } from "#project/config/operations/validateConfig.ts";
import { syncDirectiveBlocks } from "#project/sync/setup/syncDirectiveBlocks.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";
import { define } from "#workflows/config";

// @debt syncProject duplicates the one of produceTsconfigExtends.test.src.ts; one tests/helpers helper returning the parsed tsconfig would serve both
async function syncProject(
  input: Record<string, unknown>,
  files: Record<string, string> = {},
) {
  const project = createTemporaryProject({
    "package.json": "{}",
    "src/index.ts": "",
    "tests/index.ts": "",
    "bin/index.ts": "",
    "scripts/index.ts": "",
    "tsconfig.json": "{}",
    ...files,
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime(input),
    configFile: undefined,
  });

  await syncTsconfigFiles(config);

  await config.context.filesystem.flush();

  return (file: string) => JSON.parse(project.read(file));
}

async function syncPlacedProject(
  environments: Record<string, unknown>,
  files: Record<string, string>,
) {
  const project = createTemporaryProject({
    "package.json": "{}",
    "tsconfig.json": "{}",
    "src/index.ts": "",
    "src/web/app.ts": "",
    "src/web/pages/home.ts": "",
    ...files,
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({
      environments: {
        web: {
          preset: "src",
          dirs: ["src/web"],
          execution: { syntax: "2026-10" },
        },
        ...environments,
      },
    }),
    configFile: undefined,
  });

  await syncTsconfigFiles(config);

  await config.context.filesystem.flush();

  return (tsconfig: string) => {
    const parsed = getParsedCommandLineOfConfigFile(
      join(project.root, tsconfig),
      undefined,
      {
        ...sys,
        onUnRecoverableConfigFileDiagnostic({ messageText }) {
          throw new Error(flattenDiagnosticMessageText(messageText, "\n"));
        },
      },
    );

    return toSorted(
      map(parsed?.fileNames, (file) => {
        return file.slice(project.root.length + 1);
      }),
    );
  };
}

const withDist = {
  tests: {
    dist: {
      tsconfig: {},
    },
  },
};

const adminEnvironments = {
  src: {
    dirs: ["src"],
  },
  admin: {
    preset: "src",
    dirs: ["admin"],
    execution: { syntax: "2026-10" },
  },
};

describe("produceTsconfigInclude", () => {
  test("includes the globs of the environment", async () => {
    const read = await syncProject({});

    expect(read("src/tsconfig.json").include).toEqual(["**/*.ts"]);

    expect(read("bin/tsconfig.json").include).toEqual(["**/*.ts"]);
  });

  test("follows a custom tests.dirs in the tests and dist includes", async () => {
    const read = await syncProject(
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
    const read = await syncProject(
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
    const read = await syncProject(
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
    const read = await syncProject(withDist);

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
    const read = await syncProject(withDist, {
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
    const read = await syncProject(withDist, { "global.d.ts": "" });

    expect(read("src/tsconfig.json").include).toContain("../global.d.ts");

    expect(read("tests/tsconfig.json").include).toContain("../global.d.ts");

    expect(read("tests/tsconfig.dist.json").include).toContain(
      "../global.d.ts",
    );

    const without = await syncProject(withDist);

    for (const file of [
      "src/tsconfig.json",
      "tests/tsconfig.json",
      "tests/tsconfig.dist.json",
    ]) {
      expect(without(file).include).not.toContain("../global.d.ts");
    }
  });

  test("leaves out a .tsx file of an environment selecting TypeScript without a JSX flavour", async () => {
    const listProgramFiles = await syncPlacedProject(
      {},
      { "src/web/a.tsx": "" },
    );

    expect(listProgramFiles("src/web/tsconfig.json")).toEqual([
      "src/web/app.ts",
      "src/web/pages/home.ts",
    ]);
  });

  test("includes the .tsx files of a JSX flavour and sets its JSX keys", async () => {
    const read = await syncProject(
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
    const read = await syncProject(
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
      syncProject({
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
    const read = await syncProject({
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
    const read = await syncProject({});

    expect(read("tests/tsconfig.json").exclude).toEqual(["**/fixtures/**"]);

    expect(read("src/tsconfig.json").exclude).toBeUndefined();
  });

  test("excludes another environment's placement nested in the environment's directories", async () => {
    const read = await syncProject(
      {
        environments: {
          server: { preset: "bin", dirs: ["src/server"] },
        },
      },
      {
        "src/server/index.ts": "",
      },
    );

    expect(read("src/tsconfig.json").exclude).toEqual(["server/**"]);
  });

  test("keeps the environment's directory placements nested in another environment's placement", async () => {
    const listProgramFiles = await syncPlacedProject(
      {
        src: { dirs: ["src", "src/web/legacy"] },
      },
      {
        "src/web/legacy/old.ts": "",
        "src/web/legacy/deep/older.ts": "",
      },
    );

    expect(listProgramFiles("src/tsconfig.json")).toEqual([
      "src/index.ts",
      "src/web/legacy/deep/older.ts",
      "src/web/legacy/old.ts",
    ]);

    expect(listProgramFiles("src/web/tsconfig.json")).toEqual([
      "src/web/app.ts",
      "src/web/pages/home.ts",
    ]);
  });

  test("moves a directory an environment metafile places from the enclosing environment's tsconfig to its own", async () => {
    const listProgramFiles = await syncPlacedProject(
      {
        node: { preset: "bin" },
      },
      {
        "src/web/legacy/.environment.json": '{ "environment": "node" }',
        "src/web/legacy/old.ts": "",
      },
    );

    expect(listProgramFiles("src/web/tsconfig.json")).toEqual([
      "src/web/app.ts",
      "src/web/pages/home.ts",
    ]);

    expect(listProgramFiles("tsconfig.node.json")).toEqual([
      "src/web/legacy/old.ts",
    ]);
  });

  test("keeps the environment's file placements nested in another environment's placement", async () => {
    const listProgramFiles = await syncPlacedProject(
      {
        src: { dirs: ["src"], files: ["src/web/pages/kept.ts"] },
      },
      {
        "src/web/pages/kept.ts": "",
      },
    );

    expect(listProgramFiles("src/tsconfig.json")).toEqual([
      "src/index.ts",
      "src/web/pages/kept.ts",
    ]);
  });

  test("includes the declarations of an imported environment, never in a namespace not granted its directory", async () => {
    const files = {
      "admin/env.d.ts": "",
      "admin/index.ts": "",
      "scripts/index.ts": "",
    };

    const layered = {
      environments: adminEnvironments,
      src: {
        dirs: ["src", "admin"],
        structure: { layers: ["src", "*"] },
      },
    };

    const whole = await syncProject(layered, files);

    expect(whole("scripts/tsconfig.json").include).toEqual([
      "**/*.ts",
      "../admin/env.d.ts",
    ]);

    expect(whole("src/tsconfig.json").include).toEqual(["**/*.ts"]);

    const scoped = await syncProject(layered, {
      ...files,
      "scripts/.namespace.json": JSON.stringify({
        imports: {
          src: { relation: "surface", dirs: ["src"] },
        },
      }),
    });

    expect(scoped("scripts/tsconfig.json").include).toEqual(["**/*.ts"]);
  });

  test("leaves out the declarations at a directory the importer's grants do not list, its environment importable through another", async () => {
    const read = await syncProject(
      {
        environments: adminEnvironments,
        src: {
          dirs: ["src", "admin"],
        },
      },
      {
        "src/env.d.ts": "",
        "admin/env.d.ts": "",
        "admin/index.ts": "",
        "scripts/index.ts": "",
        "scripts/.namespace.json": JSON.stringify({
          imports: {
            src: { relation: "surface", dirs: ["src"] },
          },
        }),
      },
    );

    expect(read("scripts/tsconfig.json").include).toEqual([
      "**/*.ts",
      "../src/env.d.ts",
    ]);
  });

  test.each([
    ["an unpublished", "disable", ["admin/env.d.ts"]],
    ["a published", "enable", []],
  ])(
    "includes in a workspace the declarations of an environment %s root exposes",
    async (_name, published, expected) => {
      const project = createTemporaryProject({
        "package.json": JSON.stringify({ name: "root", type: "module" }),
        "tsconfig.json": "{}",
        "src/index.ts": "",
        "admin/env.d.ts": "",
        "admin/index.ts": "",
        "packages/app/package.json": JSON.stringify({
          name: "app",
          type: "module",
          dependencies: { root: "workspace:*" },
        }),
        "packages/app/.workspace.json": JSON.stringify({
          environments: {
            src: {
              execution: { syntax: "2026-10" },
            },
          },
        }),
        "packages/app/src/index.ts": 'export * from "root";\n',
      });

      const config = createProjectConfig({
        root: project.root,
        raw: withSourceRuntime({
          traits: {
            [published]: ["published"],
          },
          environments: adminEnvironments,
          src: {
            dirs: ["src", "admin"],
            exports: { ".": "admin/index.ts" },
          },
          workspaces: {
            globs: {
              "packages/*": { name: "{dir}" },
            },
          },
        }),
        configFile: undefined,
      });

      await syncTsconfigFiles(config);

      await config.context.filesystem.flush();

      const include: readonly string[] = JSON.parse(
        project.read("packages/app/src/tsconfig.json"),
      ).include;

      expect(filter(include, (glob) => endsWith(glob, "env.d.ts"))).toEqual(
        map(expected, (file) => `../../../${file}`),
      );
    },
  );

  test("writes globs relative to a tsconfig in a subdirectory", async () => {
    const read = await syncProject({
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
