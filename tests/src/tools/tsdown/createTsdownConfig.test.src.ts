import { existsSync } from "node:fs";

import { build } from "tsdown";
import { createProgram, getPreEmitDiagnostics } from "typescript";
import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { createRolePreset } from "#batiment/roles";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { index } from "#project/roles";
import { syncDirectiveBlocks } from "#project/sync/setup/syncDirectiveBlocks.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";
import { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
import { define } from "#workflows/config";

const root = getFixture("tsdown");

const declared = {
  module: "ESNext",
  moduleResolution: "Bundler",
  strict: true,
};

const subpaths = {
  paths: {
    "@scope/package": ["./src/index.ts"],
    "@scope/package/*": ["./src/*/index.ts"],
  },
};

function createProject({
  config = {},
  files = {},
  manifest = {},
  tsconfig = {},
  compilerOptions = {},
}: {
  config?: Record<string, unknown>;
  files?: Readonly<Record<string, string>>;
  manifest?: Readonly<Record<string, unknown>>;
  tsconfig?: Readonly<Record<string, unknown>>;
  compilerOptions?: Readonly<Record<string, unknown>>;
} = {}) {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@scope/package",
      type: "module",
      ...manifest,
    }),
    "engrenage.config.ts": `export default ${JSON.stringify(withSourceRuntime(config))};\n`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        outDir: "dist",
        paths: { "@scope/package": ["./src/index.ts"] },
        ...compilerOptions,
      },
      ...tsconfig,
    }),
    "src/index.ts": "export {};\n",
    ...files,
  });
}

describe("createTsdownConfig", () => {
  test("preserves synced global types in exported declarations", async () => {
    const project = createProject({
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
      compilerOptions: declared,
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
    const project = createProject({
      compilerOptions: {
        ...declared,
        ...subpaths,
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
    const project = createProject({
      config: {
        bin: {
          entries: { tool: "bin/tool.ts" },
        },
      },
      compilerOptions: declared,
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

  test("leaves a declared workspace's files out of the root entries", async () => {
    const project = createProject({
      config: {
        workspaces: {
          globs: {
            app: { name: "app" },
          },
        },
      },
      files: {
        "pnpm-workspace.yaml": "packages:\n  - app\n",
        "app/.workspace.json": "{}",
        "app/package.json": JSON.stringify({ name: "app", type: "module" }),
        "app/src/index.ts": "export {};\n",
      },
    });

    const {
      entry,
    } = await createTsdownConfig(await loadConfig(project.root), { ci: false });

    expect(entry).toEqual({ index: "src/index.ts" });
  });

  describe("defines the globals of the workspaces it imports", () => {
    function createImportingProject(own: Record<string, unknown>) {
      const environments = {
        src: {
          execution: { syntax: "2026-10" },
        },
      };

      return createProject({
        config: {
          workspaces: {
            globs: {
              "packages/*": { name: "{dir}" },
            },
          },
        },
        files: {
          "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
          "packages/b/package.json": JSON.stringify({
            name: "b",
            type: "module",
          }),
          "packages/b/.workspace.json": JSON.stringify({
            environments,
            define: {
              values: { flag: true },
            },
            src: {
              exports: { ".": "src/index.ts" },
            },
          }),
          "packages/b/tsconfig.json": JSON.stringify({
            compilerOptions: { outDir: "dist" },
          }),
          "packages/b/src/index.ts": "export const read = () => flag;\n",
          "packages/a/package.json": JSON.stringify({
            name: "a",
            type: "module",
            devDependencies: { b: "workspace:*" },
          }),
          "packages/a/.workspace.json": JSON.stringify({
            environments,
            define: { values: own },
          }),
          "packages/a/tsconfig.json": JSON.stringify({
            compilerOptions: {
              outDir: "dist",
              paths: { b: ["../b/src/index.ts"] },
            },
          }),
          "packages/a/src/index.ts": 'export { read } from "b";\n',
        },
      });
    }

    async function createAppConfig(root: string) {
      const config = await loadConfig(root);

      return createTsdownConfig(await config.context.scope("packages/a"), {
        ci: false,
      });
    }

    test("builds an imported workspace's global into the importer's output", async () => {
      const project = createImportingProject({});

      await build({
        ...(await createAppConfig(project.root)),
        config: false,
        logLevel: "silent",
      });

      const output = project.read("packages/a/dist/index.mjs");

      expect(output).toMatch(/=>\s*(?:true|!0)/);

      expect(output).not.toContain("flag");
    });

    test("defines the importer's own value over the imported workspace's", async () => {
      const project = createImportingProject({ flag: false });

      const { define } = await createAppConfig(project.root);

      expect(define).toEqual({ flag: "false" });
    });

    test("defines none of a workspace it does not import", async () => {
      const project = createImportingProject({});

      const config = await loadConfig(project.root);

      const { define } = await createTsdownConfig(
        await config.context.scope("packages/b"),
        { ci: false },
      );

      expect(define).toEqual({ flag: "true" });

      const { define: root } = await createTsdownConfig(config, { ci: false });

      expect(root).toEqual({});
    });
  });

  test("builds entries from the tsconfig paths and wires the project options", async () => {
    const config = await loadConfig(root);

    const tsdownConfig = createTsdownConfig(
      config,
      {
        ci: true,
      },
      {
        bundle: ["@auaust/toolkit"],
      },
    );

    const { typed } = await config.resolve("build");

    const resolvedConfig = await tsdownConfig;

    expect(resolvedConfig.dts).not.toHaveProperty("eager");

    expect(resolvedConfig).toMatchObject({
      cwd: config.context.root,
      entry: {
        "index": "src/index.ts",
        "alpha/index": "src/alpha/index.ts",
        "bin/cli": "bin/cli/executable.ts",
      },
      format: "esm",
      outDir: "dist",
      clean: true,
      exports: {
        exclude: ["bin/cli"],
      },
      deps: {
        onlyBundle: ["@auaust/toolkit"],
      },
      dts: {
        tsc: {
          eager: typed,
        },
      },
      failOnWarn: true,
      minify: true,
      publint: false,
      attw: {
        enabled: false,
      },
    });
  });

  test("bundles the manifest's inlined dependencies unless the options list them", async () => {
    const project = createProject({
      manifest: {
        inlinedDependencies: {
          "@auaust/toolkit": "0.5.1",
          "@octokit/core": "7.0.8",
        },
      },
    });

    const config = await loadConfig(project.root);

    expect(
      await createTsdownConfig(config, {
        ci: false,
      }),
    ).toMatchObject({
      deps: {
        onlyBundle: ["@auaust/toolkit", "@octokit/core"],
      },
    });

    expect(
      await createTsdownConfig(
        config,
        {
          ci: false,
        },
        {
          bundle: [],
        },
      ),
    ).toMatchObject({
      deps: {
        onlyBundle: [],
      },
    });
  });

  test("enables publint and attw when the project depends on them", async () => {
    const project = createProject({
      manifest: {
        devDependencies: {
          "@arethetypeswrong/core": "^0.18.0",
          "publint": "^0.3.0",
        },
      },
    });

    const config = await loadConfig(project.root);

    expect(
      await createTsdownConfig(config, {
        ci: false,
      }),
    ).toMatchObject({
      publint: true,
      attw: {
        enabled: true,
      },
    });
  });

  test("exposes no source condition beside the built exports", async () => {
    const {
      exports,
    } = await createTsdownConfig(await loadConfig(createProject().root), {
      ci: false,
    });

    expect(exports).not.toHaveProperty("devExports");

    expect(exports).toHaveProperty("bin", false);
  });

  test("drops JSDoc from JavaScript output only when shipping declarations", async () => {
    function createTypedProject(typed: boolean) {
      return createProject({
        config: {
          build: { typed },
        },
      });
    }

    expect(
      await createTsdownConfig(
        await loadConfig(createTypedProject(true).root),
        {
          ci: false,
        },
      ),
    ).toMatchObject({
      outputOptions: {
        comments: {
          jsdoc: false,
          legal: true,
          annotation: true,
        },
      },
    });

    expect(
      await createTsdownConfig(
        await loadConfig(createTypedProject(false).root),
        {
          ci: false,
        },
      ),
    ).not.toHaveProperty("outputOptions.comments");
  });

  test("fails on warnings outside CI too", async () => {
    expect(
      await createTsdownConfig(await loadConfig(root), {
        ci: false,
      }),
    ).toMatchObject({
      failOnWarn: true,
    });
  });

  describe("minify", () => {
    test("applies the same minification in and outside CI", async () => {
      const config = await loadConfig(
        createProject({
          config: { preset: "library" },
        }).root,
      );

      for (const ci of [true, false]) {
        expect(await createTsdownConfig(config, { ci })).toMatchObject({
          minify: {
            compress: {
              keepNames: { function: true, class: true },
            },
            mangle: {
              keepNames: { function: true, class: true },
            },
          },
        });
      }
    });

    test("keeps exported function names in a published build", async () => {
      const project = createProject({
        config: {
          preset: "library",
        },
        files: {
          "src/index.ts": "export function namedExport() {}\n",
        },
      });

      await build({
        ...(await createTsdownConfig(await loadConfig(project.root), {
          ci: false,
        })),
        config: false,
        logLevel: "silent",
      });

      const { namedExport } = (await import(
        `${project.root}/dist/index.mjs`
      )) as { namedExport(): void };

      expect(namedExport.name).toBe("namedExport");
    });

    test("emits declarations that resolve without the bundler runtime in a published build", async () => {
      const project = createProject({
        config: {
          preset: "library",
        },
        compilerOptions: {
          ...declared,
          ...subpaths,
        },
        tsconfig: {
          include: ["src"],
        },
        files: {
          "src/index.ts": join(
            [
              'export { Shared } from "./shared.ts";',
              "export function namedExport() {}",
            ],
            "\n",
          ),
          "src/alpha/index.ts": join(
            ['export { Shared } from "../shared.ts";', "export class Alpha {}"],
            "\n",
          ),
          "src/shared.ts": "export class Shared {}\n",
        },
      });

      await build({
        ...(await createTsdownConfig(await loadConfig(project.root), {
          ci: false,
        })),
        config: false,
        logLevel: "silent",
      });

      const program = createProgram(
        [
          project.resolve("dist/index.d.mts"),
          project.resolve("dist/alpha/index.d.mts"),
        ],
        { noEmit: true, strict: true },
      );

      expect(getPreEmitDiagnostics(program)).toEqual([]);
    });

    test("mangles names entirely outside published projects and disables on false", async () => {
      const unpublished = await loadConfig(createProject().root);

      expect((await unpublished.resolve("build")).minify).toBe(true);

      expect(
        await createTsdownConfig(unpublished, { ci: false }),
      ).toMatchObject({
        minify: true,
      });

      const disabled = await loadConfig(
        createProject({
          config: {
            build: { minify: false },
          },
        }).root,
      );

      expect(await createTsdownConfig(disabled, { ci: true })).toMatchObject({
        minify: false,
      });
    });
  });

  test("takes the output directory and its cleaning from the engrenage config over the tsconfig", async () => {
    const project = createProject({
      config: {
        build: { outDir: "build", clean: false },
      },
    });

    const config = await loadConfig(project.root);

    expect(
      await createTsdownConfig(config, {
        ci: false,
      }),
    ).toMatchObject({
      outDir: "build",
      clean: false,
    });
  });

  test("rejects two bin files giving the same command", async () => {
    const project = createProject({
      files: {
        "bin/cli.ts": "export {};\n",
        "bin/cli/executable.ts": "export {};\n",
      },
    });

    const config = await loadConfig(project.root);

    await expect(() => {
      return createTsdownConfig(config, {
        ci: false,
      });
    }).rejects.toThrow(
      "Bin command 'cli' is declared by both bin/cli.ts and bin/cli/executable.ts",
    );
  });

  test("rejects a package that is not an ES module", async () => {
    const project = createProject({
      manifest: { type: undefined },
    });

    const config = await loadConfig(project.root);

    await expect(() => {
      return createTsdownConfig(config, {
        ci: false,
      });
    }).rejects.toThrow('must declare "type": "module"');
  });

  describe("exposed files", () => {
    function createExposingProject(
      config: Record<string, unknown>,
      files: Readonly<Record<string, string>> = {},
    ) {
      return createProject({
        config,
        compilerOptions: subpaths,
        files: {
          "src/alpha/index.ts": "export {};\n",
          "src/alpha/constants.ts": "export {};\n",
          ...files,
        },
      });
    }

    test("builds the same entries from src.exports as from the equivalent paths", async () => {
      const project = createExposingProject({
        src: {
          exports: { ".": "src/index.ts", "./*": "src/*/index.ts" },
        },
      });

      const fromExports = createTsdownConfig(await loadConfig(project.root), {
        ci: false,
      });

      const fromPaths = createTsdownConfig(
        await loadConfig(createExposingProject({}).root),
        { ci: false },
      );

      expect((await fromExports).entry).toEqual({
        "index": "src/index.ts",
        "alpha/index": "src/alpha/index.ts",
      });

      expect((await fromExports).entry).toEqual((await fromPaths).entry);
    });

    test("restricts the entries to src.exports when declared", async () => {
      const project = createExposingProject({
        src: {
          exports: {
            ".": "src/index.ts",
            "./alpha/constants": "src/alpha/constants.ts",
          },
        },
      });

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).entry,
      ).toEqual({
        "index": "src/index.ts",
        "alpha/constants": "src/alpha/constants.ts",
      });
    });

    test("builds the barrel of a subpath role with an index", async () => {
      const project = createExposingProject(
        {
          src: {
            roles: [
              index(),
              createRolePreset({
                name: "models",
                index: true,
                public: true,
                subpath: true,
              })(),
            ],
          },
        },
        {
          "src/models/index.ts": "export {};\n",
        },
      );

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).entry,
      ).toMatchObject({ models: "src/models/index.ts" });
    });

    test("builds the commands from bin.entries", async () => {
      const project = createExposingProject(
        {
          bin: {
            entries: { tool: "bin/tool/executable.ts" },
          },
        },
        {
          "bin/tool/executable.ts": "export {};\n",
          "bin/other.ts": "export {};\n",
        },
      );

      expect(
        await createTsdownConfig(await loadConfig(project.root), {
          ci: false,
        }),
      ).toMatchObject({
        entry: { "bin/tool": "bin/tool/executable.ts" },
        exports: { exclude: ["bin/tool"] },
      });
    });

    test("passes data.exports to tsdown's custom exports", async () => {
      const project = createExposingProject({
        data: {
          exports: { "./presets/*.json": "data/presets/*.json" },
        },
      });

      expect(
        await createTsdownConfig(await loadConfig(project.root), {
          ci: false,
        }),
      ).toMatchObject({
        exports: {
          customExports: {
            "./presets/*.json": "./data/presets/*.json",
          },
        },
      });
    });

    test("rejects a subpath exposed by both src and data", async () => {
      const project = createExposingProject({
        data: {
          exports: { "./alpha": "data/alpha.json" },
        },
      });

      const config = await loadConfig(project.root);

      await expect(() => {
        return createTsdownConfig(config, { ci: false });
      }).rejects.toThrow(
        /Subpath '\.\/alpha' is exposed by both src .* and data\.exports/,
      );
    });
  });

  describe("target", () => {
    test("targets the browsers and the Node minimum of the baseline", async () => {
      const project = createProject({
        config: {
          environments: {
            src: {
              execution: { syntax: "2026-10" },
            },
          },
        },
      });

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).target,
      ).toEqual([
        "chrome123",
        "edge123",
        "firefox124",
        "safari17.4",
        "ios17.4",
        "node22",
      ]);
    });

    test("targets the Node major of the src registration's syntax", async () => {
      const project = createProject({
        config: {
          environments: {
            src: {
              execution: { globals: "node", syntax: 24 },
            },
          },
        },
      });

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).target,
      ).toEqual(["node24"]);
    });

    test("ignores engines.node", async () => {
      const config = {
        environments: {
          src: {
            execution: { globals: "node", syntax: 24 },
          },
        },
      };

      const withEngines = createProject({
        config,
        manifest: {
          engines: { node: ">=18" },
        },
      });

      const without = createProject({ config });

      expect(
        (
          await createTsdownConfig(await loadConfig(withEngines.root), {
            ci: false,
          })
        ).target,
      ).toEqual(
        (
          await createTsdownConfig(await loadConfig(without.root), {
            ci: false,
          })
        ).target,
      );
    });

    describe("with environments of several runtimes", () => {
      const environments = {
        src: {
          dirs: ["src"],
          execution: { globals: "node", syntax: 24 },
        },
        page: {
          preset: "src",
          dirs: ["page"],
          execution: { globals: "browser", syntax: "2026-10" },
        },
      };

      async function resolveTarget(
        config: Record<string, unknown>,
        files: Record<string, string>,
        manifest: Record<string, unknown> = {},
      ) {
        const project = createProject({
          config: {
            preset: "library",
            environments,
            ...config,
          },
          files: {
            "src/server/index.ts": "export {};\n",
            "page/widget/index.ts": "export {};\n",
            ...files,
          },
          manifest,
          compilerOptions: {
            paths: {},
          },
        });

        const { target } = await createTsdownConfig(
          await loadConfig(project.root),
          { ci: false },
        );

        return target;
      }

      const dirs = ["src", "page"];

      test("targets the only one holding a package entry", async () => {
        expect(
          await resolveTarget(
            {
              src: { dirs },
            },
            {
              "src/server/entry.ts": "export {};\n",
            },
          ),
        ).toEqual(["node24"]);
      });

      test("targets the one holding the entries of a workspace", async () => {
        const project = createProject({
          config: {
            workspaces: {
              globs: {
                "packages/kit": { name: "@scope/kit" },
              },
            },
          },
          files: {
            "pnpm-workspace.yaml": "packages:\n  - packages/kit\n",
            "packages/kit/package.json": JSON.stringify({
              name: "@scope/kit",
              type: "module",
            }),
            "packages/kit/tsconfig.json": JSON.stringify({
              compilerOptions: {
                outDir: "dist",
                paths: { "@scope/kit": ["./page/widget/index.ts"] },
              },
            }),
            "packages/kit/.workspace.json": JSON.stringify({
              preset: "library",
              environments,
              src: { dirs },
            }),
            "packages/kit/src/index.ts": "export {};\n",
            "packages/kit/page/widget/index.ts": "export {};\n",
          },
        });

        const root = await loadConfig(project.root);

        const { target } = await createTsdownConfig(
          await root.context.scope("packages/kit"),
          { ci: false },
        );

        expect(target).toContain("chrome123");
      });

      test.each([
        [
          "an entry file",
          {
            src: { dirs },
          },
          {
            "page/widget/entry.ts": "export {};\n",
          },
        ],
        [
          "src.exports",
          {
            src: {
              dirs,
              exports: { "./widget": "page/widget/index.ts" },
            },
          },
          {},
        ],
      ])(
        "refuses a second one holding an entry through %s",
        async (_, config, files) => {
          await expect(
            resolveTarget(config, {
              "src/server/entry.ts": "export {};\n",
              ...files,
            }),
          ).rejects.toThrow(
            /environments (?:src and page|page and src) hold package entries/,
          );
        },
      );

      test("sets no target for commands alone", async () => {
        expect(
          await resolveTarget(
            {
              src: { dirs },
            },
            {
              "bin/run.ts": "export {};\n",
            },
          ),
        ).toBeUndefined();
      });
    });
  });

  test("builds declarations with the src tsconfig on a solution base", async () => {
    const project = createProject({
      compilerOptions: declared,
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
    const project = createProject({
      config: {
        environments: {
          src: { tsconfig: false },
        },
      },
      compilerOptions: declared,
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

describe("createTsdownConfig plugins", () => {
  function pluginNames(plugins: unknown): string[] {
    return map(plugins as { name: string }[], ({ name }) => name);
  }

  test("lists the empty-namespaces plugins by default and omits them when switched off", async () => {
    const config = await loadConfig(root);

    expect(
      pluginNames((await createTsdownConfig(config, { ci: false })).plugins),
    ).toEqual([
      "engrenage:empty-namespaces:find",
      "engrenage:empty-namespaces:declare",
      "engrenage:entry-self-references",
      "engrenage:bin-declarations",
      "engrenage:internal-tags",
      "engrenage:build-sources",
    ]);

    expect(
      (
        await createTsdownConfig(
          config,
          {
            ci: false,
          },
          {
            plugins: {
              "empty-namespaces": false,
              "entry-self-references": false,
            },
          },
        )
      ).plugins,
    ).toEqual([
      expect.objectContaining({ name: "engrenage:bin-declarations" }),
      expect.objectContaining({ name: "engrenage:internal-tags" }),
      expect.objectContaining({ name: "engrenage:build-sources" }),
    ]);
  });

  test("rejects an unknown plugin name with the known names", async () => {
    const config = await loadConfig(root);

    await expect(() => {
      return createTsdownConfig(config, { ci: false }, {
        plugins: { unknown: false },
      } as never);
    }).rejects.toThrow(/empty-namespaces/);
  });
});
