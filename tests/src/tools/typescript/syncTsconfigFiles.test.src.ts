import { describe, expect, test } from "vitest";

import { map, sort } from "@auaust/toolkit/array";

import { selectEsLibraries } from "#project/baseline/utils/selectEsLibraries.ts";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createSyncedProject } from "#tests/helpers/createSyncedProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

const importExtensions = { allowImportingTsExtensions: true, noEmit: true };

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
    const { project, config } = await createSyncedProject({}, files);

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
    const { project, config } = await createSyncedProject(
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
    const { project, config } = await createSyncedProject(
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
    const { project, config } = await createSyncedProject(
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

    const { project, config } = await createSyncedProject(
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

    expect(sort(map(checked.discard(), ({ file }) => file))).toEqual([
      ".config/engrenage/sync.json",
      "src/tsconfig.json",
    ]);

    await (await resync(configured({ jsx: "preserve" }))).flush();

    const { compilerOptions } = JSON.parse(project.read("src/tsconfig.json"));

    expect(compilerOptions).not.toHaveProperty("customFlag");

    expect(compilerOptions.jsx).toBe("preserve");
  });

  test("drops the record of a tsconfig sync no longer writes", async () => {
    const { project, config } = await createSyncedProject(
      {
        environments: {
          src: {
            tsconfig: {
              compilerOptions: { jsx: "preserve" },
            },
          },
        },
      },
      {
        ...files,
        ".config/engrenage/sync.json": JSON.stringify({
          "tsconfig.src.json#compilerOptions": ["jsx"],
        }),
      },
    );

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read(".config/engrenage/sync.json"))).toEqual({
      "src/tsconfig.json#compilerOptions": ["jsx"],
    });
  });

  test("keeps a dropped compilerOptions entry that sync manages itself", async () => {
    const { project, config } = await createSyncedProject(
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

  test("creates a missing base tsconfig", async () => {
    const {
      project,
      config,
    } = await createSyncedProject({}, { "src/index.ts": "" });

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
      extends: "@auaust/engrenage/tsconfig/base.json",
      files: [],
      references: [{ path: "./src/tsconfig.json" }],
      compilerOptions: importExtensions,
    });
  });

  test("writes in the tests.dist tsconfig only the fields that differ from the tests tsconfig", async () => {
    const { project, config } = await createSyncedProject(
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
    const { project, config } = await createSyncedProject(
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
    const { project, config } = await createSyncedProject({}, files);

    const outdated = config.context.filesystem.discard();

    expect(sort(map(outdated, ({ file }) => file))).toEqual([
      "src/tsconfig.json",
      "tsconfig.json",
    ]);

    expect(project.read("src/tsconfig.json")).toBe(files["src/tsconfig.json"]);
  });

  test("writes verbatimModuleSyntax into the base tsconfig only when it is off and rejects a contradicting compiler option", async () => {
    const { project, config } = await createSyncedProject(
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
      await createSyncedProject(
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
