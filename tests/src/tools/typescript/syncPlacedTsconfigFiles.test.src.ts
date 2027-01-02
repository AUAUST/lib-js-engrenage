import { describe, expect, test } from "vitest";

import { createSyncedProject } from "#tests/helpers/createSyncedProject.ts";

describe("syncTsconfigFiles by environment placement", () => {
  test("creates the tsconfig of an active environment only", async () => {
    const { project, config } = await createSyncedProject(
      {},
      {
        "src/index.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("src/tsconfig.json")).include).toEqual([
      "**/*.ts",
    ]);

    expect(() => project.read("tests/tsconfig.json")).toThrow("ENOENT");

    expect(() => project.read("scripts/tsconfig.json")).toThrow("ENOENT");
  });

  test("removes the tsconfig of an environment without files", async () => {
    const { project, config } = await createSyncedProject(
      {
        scripts: { roles: [] },
      },
      {
        "src/index.ts": "",
        "tsconfig.json": JSON.stringify({
          references: [
            { path: "./src/tsconfig.json" },
            { path: "./scripts/tsconfig.json" },
          ],
        }),
        "scripts/tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(() => project.read("scripts/tsconfig.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./src/tsconfig.json" },
    ]);
  });

  test("writes no tsconfig for an environment holding no file in its languages", async () => {
    const { project, config } = await createSyncedProject(
      {},
      {
        "src/index.ts": "",
        "scripts/README.md": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(() => project.read("scripts/tsconfig.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./src/tsconfig.json" },
    ]);
  });

  test("writes the tsconfig of an environment whose files lie only in its own nested placement", async () => {
    const { project, config } = await createSyncedProject(
      {
        environments: {
          probes: { preset: "bin", dirs: ["probes", "probes/inner"] },
        },
      },
      {
        "src/index.ts": "",
        "probes/inner/probe.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("probes/tsconfig.json")).include).toEqual(
      expect.arrayContaining(["inner/**/*.ts"]),
    );
  });

  test("creates the tooling tsconfig without the scripts one when only tooling is active", async () => {
    const { project, config } = await createSyncedProject(
      {},
      {
        "src/index.ts": "",
        "vite.config.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("tooling/tsconfig.json")).include).toEqual(
      expect.arrayContaining(["../*.config.ts"]),
    );

    expect(() => project.read("scripts/tsconfig.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./src/tsconfig.json" },
      { path: "./tooling/tsconfig.json" },
    ]);
  });

  test("writes neither tests tsconfig when another environment's placement takes every tests file", async () => {
    const { project, config } = await createSyncedProject(
      {
        preset: "library",
        environments: {
          probes: { preset: "bin", dirs: ["tests/probes"] },
        },
      },
      {
        "src/index.ts": "",
        "tests/probes/probe.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(() => project.read("tests/tsconfig.json")).toThrow("ENOENT");

    expect(() => project.read("tests/tsconfig.dist.json")).toThrow("ENOENT");

    expect(
      JSON.parse(project.read("tests/probes/tsconfig.json")).include,
    ).toEqual(expect.arrayContaining(["**/*.ts"]));
  });

  test("excludes a workspace's own fixtures and includes its own source declarations", async () => {
    const { project, config } = await createSyncedProject(
      {
        workspaces: {
          globs: {
            theme: { name: "theme" },
          },
        },
      },
      {
        "src/index.ts": "",
        "src/env.d.ts": "",
        "tests/a.test.ts": "",
        "theme/package.json": JSON.stringify({ name: "theme", type: "module" }),
        "theme/.workspace.json": JSON.stringify({
          environments: {
            src: {
              execution: { syntax: "2026-10" },
            },
          },
        }),
        "theme/src/index.ts": "",
        "theme/src/env.d.ts": "",
        "theme/tests/a.test.ts": "",
        "theme/tests/fixtures/b.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    const tests = JSON.parse(project.read("theme/tests/tsconfig.json"));

    expect(tests.exclude).toEqual(["**/fixtures/**"]);

    expect(tests.include).toContain("../src/env.d.ts");

    expect(tests.include).not.toContain("../../src/env.d.ts");

    expect((await config.resolve("files")).fixtures).toEqual([
      "tests/**/fixtures/**",
      "theme/tests/**/fixtures/**",
    ]);
  });

  test("writes each environment's tsconfig in its first directory, in each scope", async () => {
    const { project, config } = await createSyncedProject(
      {
        environments: {
          admin: {
            preset: "src",
            dirs: ["src/admin"],
            execution: { syntax: "2026-10" },
          },
        },
        workspaces: {
          globs: {
            theme: { name: "theme" },
          },
        },
      },
      {
        "src/index.ts": "",
        "src/admin/index.ts": "",
        "theme/package.json": JSON.stringify({ name: "theme", type: "module" }),
        "theme/.workspace.json": JSON.stringify({
          environments: {
            src: {
              execution: { syntax: "2026-10" },
            },
          },
        }),
        "theme/src/index.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    const read = (file: string) => JSON.parse(project.read(file));

    expect(read("src/tsconfig.json")).toMatchObject({
      extends: "../tsconfig.json",
      exclude: ["admin/**"],
      compilerOptions: { rootDir: ".." },
    });

    expect(read("src/admin/tsconfig.json")).toMatchObject({
      extends: "../../tsconfig.json",
      compilerOptions: { rootDir: "../.." },
    });

    expect(read("theme/src/tsconfig.json").compilerOptions.rootDir).toBe("..");

    expect(read("tsconfig.json").references).toEqual([
      { path: "./src/tsconfig.json" },
      { path: "./theme/src/tsconfig.json" },
      { path: "./src/admin/tsconfig.json" },
    ]);

    expect(() => project.read("tsconfig.src.json")).toThrow("ENOENT");
  });

  test("places the tsconfig of an environment covering its scope root in its first other directory", async () => {
    const { project, config } = await createSyncedProject(
      {
        environments: {
          src: { dirs: [".", "src"] },
        },
      },
      {
        "src/index.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("src/tsconfig.json")).extends).toBe(
      "../tsconfig.json",
    );

    expect(JSON.parse(project.read("tsconfig.json")).files).toEqual([]);
  });

  test("keeps the tsconfig of an environment placed only on its scope root and globs at that root", async () => {
    const { project, config } = await createSyncedProject(
      {
        environments: {
          probes: {
            preset: "bin",
            dirs: ["."],
            files: ["probe.ts"],
          },
        },
      },
      {
        "src/index.ts": "",
        "probe.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    const probes = JSON.parse(project.read("tsconfig.probes.json"));

    expect(probes.include).toContain("probe.ts");

    expect(probes.compilerOptions).not.toHaveProperty("rootDir");
  });

  test("rejects two environment tsconfigs on one file", async () => {
    await expect(
      createSyncedProject(
        {
          environments: {
            probes: {
              preset: "bin",
              dirs: ["probes"],
              tsconfig: { path: "src/tsconfig.json" },
            },
          },
        },
        {
          "src/index.ts": "",
          "probes/probe.ts": "",
          "tsconfig.json": "{}",
        },
      ),
    ).rejects.toThrow(
      "the src tsconfig and the probes tsconfig both resolve to src/tsconfig.json",
    );
  });
});
