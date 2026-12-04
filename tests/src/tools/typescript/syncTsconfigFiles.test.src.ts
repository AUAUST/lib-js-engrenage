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
  "tsconfig.src.json": JSON.stringify({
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

const buildInfoFile = "./node_modules/.cache/typescript/tsconfig.src.tsbuildinfo";

describe("syncTsconfigFiles", () => {
  test("writes managed fields and keeps every other field", async () => {
    const { project, config } = await createProject({}, files);

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("tsconfig.src.json"))).toEqual({
      extends: "./tsconfig.json",
      include: ["src/**/*.ts"],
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
      },
    });

    expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
      extends: "@auaust/engrenage/tsconfig/base.json",
      files: [],
      references: [{ path: "./tsconfig.src.json" }],
      compilerOptions: { ...importExtensions, strict: true },
    });
  });

  test("writes the root tsconfig of a registration outside the built-in names", async () => {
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

    expect(JSON.parse(project.read("tsconfig.web.json")).include).toEqual([
      "web/**/*.ts",
    ]);

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./tsconfig.src.json" },
      { path: "./tsconfig.web.json" },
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

    const tsconfig = JSON.parse(project.read("tsconfig.src.json"));

    expect(tsconfig.extends).toBe("./tsconfig.json");
    expect(tsconfig.include).toEqual(["custom/**/*"]);

    expect(tsconfig.compilerOptions).toEqual({
      target: "ESNext",
      lib: ["dom"],
      types: ["node"],
      module: "NodeNext",
      moduleResolution: "NodeNext",
      paths: { "#a": ["./a.ts"] },
      incremental: true,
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
      JSON.parse(project.read("tsconfig.src.json")).compilerOptions,
    ).toEqual({
      target: "ESNext",
      lib: selectEsLibraries("2026-10"),
      types: [],
      module: "NodeNext",
      moduleResolution: "NodeNext",
      paths: { "#a": ["./a.ts"] },
      incremental: true,
      tsBuildInfoFile: "./custom.tsbuildinfo",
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
    ).toEqual([".engrenage/sync.json", "tsconfig.src.json"]);

    await (await resync(configured({ jsx: "preserve" }))).flush();

    const { compilerOptions } = JSON.parse(project.read("tsconfig.src.json"));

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
      JSON.parse(project.read("tsconfig.src.json")).compilerOptions.incremental,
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

    expect(JSON.parse(project.read("tsconfig.src.json")).include).toEqual([
      "src/**/*.ts",
    ]);

    expect(() => project.read("tsconfig.tests.json")).toThrow("ENOENT");

    expect(() => project.read("tsconfig.scripts.json")).toThrow("ENOENT");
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
            { path: "./tsconfig.src.json" },
            { path: "./tsconfig.scripts.json" },
          ],
        }),
        "tsconfig.scripts.json": "{}",
      },
    );

    await config.context.filesystem.flush();

    expect(() => project.read("tsconfig.scripts.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./tsconfig.src.json" },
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

    expect(() => project.read("tsconfig.scripts.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./tsconfig.src.json" },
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

    expect(JSON.parse(project.read("tsconfig.probes.json")).include).toEqual(
      expect.arrayContaining(["probes/inner/**/*.ts"]),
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

    expect(JSON.parse(project.read("tsconfig.tooling.json")).include).toEqual(
      expect.arrayContaining(["*.config.ts"]),
    );

    expect(() => project.read("tsconfig.scripts.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.json")).references).toEqual([
      { path: "./tsconfig.src.json" },
      { path: "./tsconfig.tooling.json" },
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

    expect(() => project.read("tsconfig.tests.json")).toThrow("ENOENT");

    expect(() => project.read("tsconfig.tests.dist.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("tsconfig.probes.json")).include).toEqual(
      expect.arrayContaining(["tests/probes/**/*.ts"]),
    );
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

    const tests = JSON.parse(project.read("theme/tsconfig.tests.json"));

    expect(tests.exclude).toEqual(["tests/**/fixtures/**"]);

    expect(tests.include).toContain("src/env.d.ts");

    expect(tests.include).not.toContain("../src/env.d.ts");

    expect((await config.resolve("files")).fixtures).toEqual([
      "tests/**/fixtures/**",
      "theme/tests/**/fixtures/**",
    ]);
  });

  test("points each environment directory below a scope root to its environment's tsconfig", async () => {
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

    expect(JSON.parse(project.read("src/tsconfig.json"))).toEqual({
      extends: "../tsconfig.src.json",
    });

    expect(JSON.parse(project.read("src/admin/tsconfig.json"))).toEqual({
      extends: "../../tsconfig.admin.json",
    });

    expect(JSON.parse(project.read("theme/src/tsconfig.json"))).toEqual({
      extends: "../tsconfig.src.json",
    });

    expect(() => project.read("theme/tsconfig.json")).toThrow("ENOENT");
  });

  test("writes no stub over the environment's own tsconfig or in a scope root", async () => {
    const { project, config } = await createProject(
      {
        environments: {
          src: {
            dirs: [".", "src"],
            tsconfig: { path: "src/tsconfig.json" },
          },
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

  test("rejects another environment's tsconfig in an environment directory", async () => {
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
      "The probes tsconfig lies at src/tsconfig.json, in a directory of the src environment",
    );
  });

  test("removes a stub sync no longer writes and keeps a hand-written tsconfig.json", async () => {
    const placed = (dirs: readonly string[]) => {
      return {
        environments: {
          probes: { preset: "bin", dirs },
        },
      };
    };

    const { project, config } = await createProject(placed(["probes"]), {
      "src/index.ts": "",
      "probes/inner/probe.ts": "",
      "docs/tsconfig.json": "{}",
      "tsconfig.json": "{}",
    });

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("probes/tsconfig.json"))).toEqual({
      extends: "../tsconfig.probes.json",
    });

    const next = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime(placed(["probes/inner"])),
      configFile: undefined,
    });

    await syncTsconfigFiles(next);

    await next.context.filesystem.flush();

    expect(() => project.read("probes/tsconfig.json")).toThrow("ENOENT");

    expect(JSON.parse(project.read("probes/inner/tsconfig.json"))).toEqual({
      extends: "../../tsconfig.probes.json",
    });

    expect(project.read("docs/tsconfig.json")).toBe("{}");
  });

  test("creates a missing base tsconfig", async () => {
    const { project, config } = await createProject({}, { "src/index.ts": "" });

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
      extends: "@auaust/engrenage/tsconfig/base.json",
      files: [],
      references: [{ path: "./tsconfig.src.json" }],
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
        "tsconfig.tests.dist.json": JSON.stringify({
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

    expect(JSON.parse(project.read("tsconfig.tests.dist.json"))).toEqual({
      extends: "./tsconfig.tests.json",
      include: expect.not.arrayContaining(["stale/**/*.ts"]),
      compilerOptions: {
        strict: true,
        paths: {},
        skipLibCheck: false,
        incremental: true,
        tsBuildInfoFile: "./node_modules/.cache/typescript/tsconfig.tests.dist.tsbuildinfo",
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
    } = JSON.parse(project.read("tsconfig.tests.dist.json"));

    expect(compilerOptions.lib).toEqual(["ES2025", "DOM"]);
  });

  test("reports drift without writing under --check", async () => {
    const { project, config } = await createProject({}, files);

    const outdated = config.context.filesystem.discard();

    expect(outdated.map(({ file }) => file).sort()).toEqual([
      ".engrenage/sync.json",
      "src/tsconfig.json",
      "tsconfig.json",
      "tsconfig.src.json",
    ]);

    expect(project.read("tsconfig.src.json")).toBe(files["tsconfig.src.json"]);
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
