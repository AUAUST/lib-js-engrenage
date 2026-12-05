import { describe, expect, test } from "vitest";

import { selectEsLibraries } from "#project/baseline/utils/selectEsLibraries.ts";
import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/utils/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

const importExtensions = { allowImportingTsExtensions: true, noEmit: true };

async function createProject(
  input: Record<string, unknown>,
  files: Record<string, string>,
) {
  const project = createTemporaryProject({
    "package.json": "{}",
    ...files,
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime(input),
    configFile: undefined,
  });

  await syncTsconfigFiles(config);

  return { project, config };
}

const files = {
  "src/index.ts": "",
  "tsconfig.json": JSON.stringify({
    extends: "./base.json",
    compilerOptions: { strict: true },
  }),
  "src/tsconfig.json": JSON.stringify({
    include: ["custom/**/*"],
    compilerOptions: {
      lib: ["dom"],
      module: "NodeNext",
      moduleResolution: "NodeNext",
      paths: { "#a": ["./a.ts"] },
    },
    exclude: ["dist"],
  }),
};

const buildInfoFile = "../node_modules/.cache/typescript/tsconfig.src.tsbuildinfo";

describe("syncTsconfigFiles", () => {
  test("writes managed fields and keeps every other field", async () => {
    const { project, config } = await createProject({}, files);

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("src/tsconfig.json"))).toEqual({
      extends: "../tsconfig.json",
      include: ["**/*.ts"],
      exclude: ["dist"],
      compilerOptions: {
        target: "ESNext",
        lib: selectEsLibraries("2026-10"),
        types: [],
        module: "NodeNext",
        moduleResolution: "NodeNext",
        paths: { "#a": ["./a.ts"] },
        incremental: true,
        tsBuildInfoFile: buildInfoFile,
        rootDir: "..",
      },
    });

    expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
      extends: "@auaust/engrenage/tsconfig/base.json",
      files: [],
      references: [{ path: "./src/tsconfig.json" }],
      compilerOptions: { ...importExtensions, strict: true },
    });
  });

  test("writes the tsconfig of a registration outside the built-in names in its directory", async () => {
    const { project, config } = await createProject(
      {
        environments: {
          web: {
            preset: "src",
            dirs: ["web"],
            execution: { syntax: "2026-10" },
          },
        },
      },
      {
        ...files,
        "web/page.ts": "",
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("web/tsconfig.json")).include).toEqual([
      "**/*.ts",
    ]);

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./src/tsconfig.json" },
      { path: "./web/tsconfig.json" },
    ]);
  });

  test("leaves a false list and an unmanaged scalar untouched", async () => {
    const { project, config } = await createProject(
      {
        environments: {
          src: {
            execution: {
              globals: "node",
              syntax: 24,
            },
            tsconfig: {
              include: false,
              lib: false,
              unmanaged: ["compilerOptions.tsBuildInfoFile"],
            },
          },
        },
      },
      files,
    );

    await config.context.filesystem.flush();

    const tsconfig = JSON.parse(project.read("src/tsconfig.json"));

    expect(tsconfig.extends).toBe("../tsconfig.json");
    expect(tsconfig.include).toEqual(["custom/**/*"]);

    expect(tsconfig.compilerOptions).toEqual({
      target: "ESNext",
      lib: ["dom"],
      types: ["node"],
      module: "NodeNext",
      moduleResolution: "NodeNext",
      paths: { "#a": ["./a.ts"] },
      incremental: true,
      rootDir: "..",
    });
  });

  test("writes compilerOptions over managed and custom fields", async () => {
    const { project, config } = await createProject(
      {
        environments: {
          src: {
            tsconfig: {
              compilerOptions: {
                tsBuildInfoFile: "./custom.tsbuildinfo",
                customFlag: { a: 1 },
              },
            },
          },
        },
      },
      files,
    );

    await config.context.filesystem.flush();

    expect(
      JSON.parse(project.read("src/tsconfig.json")).compilerOptions,
    ).toEqual({
      target: "ESNext",
      lib: selectEsLibraries("2026-10"),
      types: [],
      module: "NodeNext",
      moduleResolution: "NodeNext",
      paths: { "#a": ["./a.ts"] },
      incremental: true,
      tsBuildInfoFile: "./custom.tsbuildinfo",
      rootDir: "..",
      customFlag: { a: 1 },
    });
  });

  test("removes a compilerOptions entry dropped from the config and reports it under --check", async () => {
    const configured = (compilerOptions: Record<string, unknown>) => {
      return {
        environments: {
          src: {
            tsconfig: { compilerOptions },
          },
        },
      };
    };

    const { project, config } = await createProject(
      configured({ customFlag: true, jsx: "preserve" }),
      files,
    );

    await config.context.filesystem.flush();

    async function resync(input: Record<string, unknown>) {
      const next = createProjectConfig({
        root: project.root,
        raw: withSourceRuntime(input),
        configFile: undefined,
      });

      await syncTsconfigFiles(next);

      return next.context.filesystem;
    }

    const checked = await resync(configured({ jsx: "preserve" }));

    expect(
      checked
        .discard()
        .map(({ file }) => file)
        .sort(),
    ).toEqual([".engrenage/sync.json", "src/tsconfig.json"]);

    await (await resync(configured({ jsx: "preserve" }))).flush();

    const { compilerOptions } = JSON.parse(project.read("src/tsconfig.json"));

    expect(compilerOptions).not.toHaveProperty("customFlag");

    expect(compilerOptions.jsx).toBe("preserve");
  });

  test("keeps a dropped compilerOptions entry that sync manages itself", async () => {
    const { project, config } = await createProject(
      {
        environments: {
          src: {
            tsconfig: {
              compilerOptions: { incremental: false },
            },
          },
        },
      },
      files,
    );

    await config.context.filesystem.flush();

    const next = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({}),
      configFile: undefined,
    });

    await syncTsconfigFiles(next);

    await next.context.filesystem.flush();

    expect(
      JSON.parse(project.read("src/tsconfig.json")).compilerOptions.incremental,
    ).toBe(true);
  });

  test("creates the tsconfig of an active environment only", async () => {
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
    const { project, config } = await createProject(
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
      createProject(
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

  test("moves a project from root environment tsconfigs and stubs to the directory layout", async () => {
    const stub = JSON.stringify({ extends: "../tsconfig.probes.json" });

    const { project, config } = await createProject(
      {
        environments: {
          probes: { preset: "bin", dirs: ["probes"] },
        },
      },
      {
        "src/index.ts": "",
        "probes/probe.ts": "",
        "old/probe.ts": "",
        "tsconfig.json": JSON.stringify({
          files: [],
          references: [
            { path: "./tsconfig.src.json" },
            { path: "./tsconfig.probes.json" },
          ],
        }),
        "tsconfig.src.json": JSON.stringify({ include: ["src/**/*.ts"] }),
        "tsconfig.probes.json": JSON.stringify({ include: ["probes/**/*.ts"] }),
        "src/tsconfig.json": JSON.stringify({
          extends: "../tsconfig.src.json",
        }),
        "probes/tsconfig.json": stub,
        "old/tsconfig.json": stub,
        "docs/tsconfig.json": "{}",
        ".engrenage/sync.json": JSON.stringify({
          "tsconfig#stubs": [
            "old/tsconfig.json",
            "probes/tsconfig.json",
            "src/tsconfig.json",
          ],
        }),
      },
    );

    await config.context.filesystem.flush();

    for (const file of [
      "tsconfig.src.json",
      "tsconfig.probes.json",
      "old/tsconfig.json",
    ]) {
      expect(() => project.read(file)).toThrow("ENOENT");
    }

    expect(JSON.parse(project.read("src/tsconfig.json")).extends).toBe(
      "../tsconfig.json",
    );

    expect(JSON.parse(project.read("probes/tsconfig.json"))).toMatchObject({
      extends: "../tsconfig.json",
      include: ["**/*.ts"],
    });

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./src/tsconfig.json" },
      { path: "./probes/tsconfig.json" },
    ]);

    expect(project.read("docs/tsconfig.json")).toBe("{}");

    expect(JSON.parse(project.read(".engrenage/sync.json"))).not.toHaveProperty(
      "tsconfig#stubs",
    );
  });

  test("creates a missing base tsconfig", async () => {
    const { project, config } = await createProject({}, { "src/index.ts": "" });

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
      extends: "@auaust/engrenage/tsconfig/base.json",
      files: [],
      references: [{ path: "./src/tsconfig.json" }],
      compilerOptions: importExtensions,
    });
  });

  test("writes in the tests.dist tsconfig only the fields that differ from the tests tsconfig", async () => {
    const { project, config } = await createProject(
      {
        preset: "library",
      },
      {
        "tests/index.test.ts": "",
        "tsconfig.json": "{}",
        "tests/tsconfig.dist.json": JSON.stringify({
          include: ["stale/**/*.ts"],
          compilerOptions: {
            target: "ES5",
            lib: ["ES5"],
            strict: true,
          },
        }),
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("tests/tsconfig.dist.json"))).toEqual({
      extends: "./tsconfig.json",
      include: expect.not.arrayContaining(["stale/**/*.ts"]),
      compilerOptions: {
        strict: true,
        paths: {},
        skipLibCheck: false,
        incremental: true,
        tsBuildInfoFile: "../node_modules/.cache/typescript/tsconfig.tests.dist.tsbuildinfo",
      },
    });
  });

  test("keeps the inherited fields of a tests.dist tsconfig that configures them", async () => {
    const { project, config } = await createProject(
      {
        tests: {
          dist: {
            tsconfig: { lib: ["ES2025", "DOM"] },
          },
        },
      },
      {
        "tests/index.test.ts": "",
        "tsconfig.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    const {
      compilerOptions,
    } = JSON.parse(project.read("tests/tsconfig.dist.json"));

    expect(compilerOptions.lib).toEqual(["ES2025", "DOM"]);
  });

  test("reports drift without writing under --check", async () => {
    const { project, config } = await createProject({}, files);

    const outdated = config.context.filesystem.discard();

    expect(outdated.map(({ file }) => file).sort()).toEqual([
      "src/tsconfig.json",
      "tsconfig.json",
    ]);

    expect(project.read("src/tsconfig.json")).toBe(files["src/tsconfig.json"]);
  });

  test("writes verbatimModuleSyntax into the base tsconfig only when it is off and rejects a contradicting compiler option", async () => {
    const { project, config } = await createProject(
      {
        typescript: { verbatimModuleSyntax: false },
      },
      files,
    );

    await config.context.filesystem.flush();

    expect(
      JSON.parse(project.read("tsconfig.json")).compilerOptions,
    ).toMatchObject({ verbatimModuleSyntax: false });

    await expect(async () => {
      await createProject(
        {
          typescript: {
            verbatimModuleSyntax: false,
            tsconfig: {
              compilerOptions: { verbatimModuleSyntax: true },
            },
          },
        },
        files,
      );
    }).rejects.toThrow("contradicts typescript.verbatimModuleSyntax");
  });
});
