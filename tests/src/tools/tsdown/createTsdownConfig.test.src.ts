import { build } from "tsdown";
import { createProgram, getPreEmitDiagnostics } from "typescript";
import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { bundlerOptions, packageSubpaths } from "#tests/constants.ts";
import { createTsdownProject } from "#tests/helpers/createTsdownProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";

const root = getFixture("tsdown");

describe("createTsdownConfig", () => {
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
    const project = createTsdownProject({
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
    const project = createTsdownProject({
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
    } = await createTsdownConfig(await loadConfig(createTsdownProject().root), {
      ci: false,
    });

    expect(exports).not.toHaveProperty("devExports");

    expect(exports).toHaveProperty("bin", false);
  });

  test("drops JSDoc from JavaScript output only when shipping declarations", async () => {
    function createTypedProject(typed: boolean) {
      return createTsdownProject({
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
        createTsdownProject({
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
      const project = createTsdownProject({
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
      const project = createTsdownProject({
        config: {
          preset: "library",
        },
        compilerOptions: {
          ...bundlerOptions,
          ...packageSubpaths,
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
      const unpublished = await loadConfig(createTsdownProject().root);

      expect((await unpublished.resolve("build")).minify).toBe(true);

      expect(
        await createTsdownConfig(unpublished, { ci: false }),
      ).toMatchObject({
        minify: true,
      });

      const disabled = await loadConfig(
        createTsdownProject({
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
    const project = createTsdownProject({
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
    const project = createTsdownProject({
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
    const project = createTsdownProject({
      manifest: { type: undefined },
    });

    const config = await loadConfig(project.root);

    await expect(() => {
      return createTsdownConfig(config, {
        ci: false,
      });
    }).rejects.toThrow('must declare "type": "module"');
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
