import { describe, expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncPlacedTsconfigs } from "#tests/helpers/syncPlacedTsconfigs.ts";
import { syncProjectTsconfigs } from "#tests/helpers/syncProjectTsconfigs.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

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

describe("produceTsconfigInclude with placements and imported environments", () => {
  test("excludes another environment's placement nested in the environment's directories", async () => {
    const read = await syncProjectTsconfigs(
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
    const listProgramFiles = await syncPlacedTsconfigs(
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
    const listProgramFiles = await syncPlacedTsconfigs(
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
    const listProgramFiles = await syncPlacedTsconfigs(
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

    const whole = await syncProjectTsconfigs(layered, files);

    expect(whole("scripts/tsconfig.json").include).toEqual([
      "**/*.ts",
      "../admin/env.d.ts",
    ]);

    expect(whole("src/tsconfig.json").include).toEqual(["**/*.ts"]);

    const scoped = await syncProjectTsconfigs(layered, {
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
    const read = await syncProjectTsconfigs(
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
});
