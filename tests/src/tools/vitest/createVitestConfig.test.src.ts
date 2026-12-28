import { execFileSync } from "node:child_process";
import { mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";

import { createServer, mergeConfig } from "vite";
import { afterEach, describe, expect, test, vi } from "vitest";
import { configDefaults } from "vitest/config";
import { startVitest, type Vitest } from "vitest/node";

import {
  filter,
  flatMap,
  map,
  some,
  join as toolkitJoin,
  toSorted,
} from "@auaust/toolkit/array";
import { includes, startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { testsetup } from "#project/roles";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { defineViteConfig } from "#tools/vite/config/defineViteConfig";
import { createViteConfig } from "#tools/vite/operations/createViteConfig.ts";
import { defineVitestConfig } from "#tools/vitest/config/defineVitestConfig";
import { createVitestConfig } from "#tools/vitest/operations/createVitestConfig.ts";
import { createVitestLayer } from "#tools/vitest/operations/createVitestLayer.ts";
import type { Options } from "#tools/vitest/types";

const root = getFixture("vitest");

const typescriptPackage = fileURLToPath(
  new URL("../../../../node_modules/typescript", import.meta.url),
);

const vitestPackage = fileURLToPath(
  new URL("../../../../node_modules/vitest", import.meta.url),
);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function listRunFiles(vitest: Vitest): string[] {
  return toSorted(
    map(vitest.state.getFiles(), ({ projectName, name, result }) => {
      return `${projectName} ${name} ${result?.state}`;
    }),
  );
}

describe("createVitestConfig", () => {
  test("returns only the test layer: sources through the tsconfig paths and the project tsconfig outside build mode", async () => {
    const config = await loadConfig(root);

    const vitestConfig = createVitestConfig(config, {
      command: "serve",
      mode: "test",
    });

    expect(await vitestConfig).not.toHaveProperty("root");
    expect(await vitestConfig).not.toHaveProperty("build");

    expect(await vitestConfig).toMatchObject({
      tsconfig: join(root, "tsconfig.json"),
      resolve: {
        tsconfigPaths: true,
      },
      plugins: [
        {
          name: "engrenage:out-dir-guard",
        },
      ],
      test: {
        isolate: true,
        restoreMocks: false,
        exclude: [...configDefaults.exclude, "tests/**/fixtures/**"],
        coverage: {
          provider: "istanbul",
        },
        typecheck: {
          exclude: [...configDefaults.exclude, "tests/**/fixtures/**"],
          tsconfig: join(root, "tests/tsconfig.json"),
        },
      },
    });

    expect(
      (
        await createVitestConfig(
          config,
          {
            command: "serve",
            mode: "test",
          },
          {
            plugins: { "out-dir-guard": false },
          },
        )
      ).plugins,
    ).toEqual([]);
  });

  test("collects the configured and Vitest's default test extensions, by mode", async () => {
    const config = await loadConfig(root);

    const include = (
      await createVitestConfig(config, { command: "serve", mode: "test" })
    ).test?.include;

    expect(include).toEqual(
      expect.arrayContaining([
        "**/*.test.ts",
        "**/*.test.?(c|m)[jt]s?(x)",
        "**/*.test.src.?(c|m)[jt]s?(x)",
      ]),
    );

    expect(some(include, (pattern) => includes(pattern, ".dist"))).toBe(false);
  });

  test("loads the setup file of the tests root and adds the given ones", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default { tests: { roles: ${JSON.stringify([testsetup()])} } };\n`,
      "tests/setup.ts": "",
    });

    const config = await loadConfig(project.root);

    const env = { command: "serve", mode: "test" } as const;

    expect((await createVitestConfig(config, env)).test?.setupFiles).toEqual([
      "tests/setup.ts",
    ]);

    expect(
      (
        await createVitestConfig(config, env, {
          setupFiles: ["other.ts"],
        })
      ).test?.setupFiles,
    ).toEqual(["tests/setup.ts", "other.ts"]);
  });

  test("tests the build output with the dist tsconfig in build mode", async () => {
    const config = await loadConfig(root);

    const vitestConfig = createVitestConfig(config, {
      command: "serve",
      mode: "build",
    });

    expect((await vitestConfig).tsconfig).toBe(
      join(root, "tests/tsconfig.dist.json"),
    );

    expect((await vitestConfig).test?.typecheck?.tsconfig).toBe(
      join(root, "tests/tsconfig.dist.json"),
    );

    expect((await vitestConfig).resolve?.tsconfigPaths).toBe(false);
    expect((await vitestConfig).plugins).toHaveLength(1);
  });

  test("fails in build mode when the dist tsconfig is missing", async () => {
    const config = await loadConfig(
      createTemporaryProject({
        "engrenage.config.ts": 'export default { preset: "library" };\n',
        "tests/index.test.ts": "",
      }).root,
    );

    await expect(() => {
      return createVitestConfig(config, {
        command: "serve",
        mode: "build",
      });
    }).rejects.toThrow(
      "The dist tsconfig tests/tsconfig.dist.json does not exist",
    );
  });

  test("fails in build mode when another environment takes every tests file", async () => {
    const config = await loadConfig(
      createTemporaryProject({
        "engrenage.config.ts": toolkitJoin(
          [
            "export default {",
            '  preset: "library",',
            '  environments: { probes: { preset: "bin", dirs: ["tests/probes"] } },',
            "};\n",
          ],
          "\n",
        ),
        "tests/probes/probe.ts": "",
      }).root,
    );

    await expect(() => {
      return createVitestConfig(config, {
        command: "serve",
        mode: "build",
      });
    }).rejects.toThrow("The tests environment is inactive at the project root");
  });

  test("fails only when a package import resolves into the build output, even through a symlinked root", async () => {
    const project = createTemporaryProject();

    const linkedRoot = project.resolve("linked");

    symlinkSync(root, linkedRoot);

    for (const projectRoot of [root, linkedRoot]) {
      const config = await loadConfig(projectRoot);

      const server = await createServer({
        ...mergeConfig(
          await createViteConfig(config, {
            isTesting: true,
          }),
          await createVitestConfig(config, {
            command: "serve",
            mode: "test",
          }),
        ),
        configFile: false,
        logLevel: "silent",
      });

      const { pluginContainer } = server.environments.ssr;

      const importer = join(projectRoot, "src/index.ts");

      try {
        await expect(
          pluginContainer.resolveId("@fixture/vitest", importer),
        ).resolves.toMatchObject({
          id: join(root, "src/index.ts"),
        });

        await expect(
          pluginContainer.resolveId("@fixture/vitest/data.json", importer),
        ).resolves.toMatchObject({
          id: join(root, "data/data.json"),
        });

        await expect(
          pluginContainer.resolveId("@fixture/vitest/extra", importer),
        ).rejects.toThrow(
          "'@fixture/vitest/extra' resolves to the build output",
        );
      } finally {
        await server.close();
      }
    }
  });
});

describe("createVitestConfig type checking", () => {
  test("fails the Vitest type check on a wrong type assertion in a test file, running each test once", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "tsconfig.json": '{ "files": [], "references": [{ "path": "./tests/tsconfig.json" }] }',
      "tests/tsconfig.json": '{ "compilerOptions": { "strict": true, "noEmit": true, "composite": true, "noEmitOnError": false, "types": [] }, "include": ["."] }',
      "tests/failing.test.ts": 'import { expectTypeOf, test } from "vitest";\ntest("failing", () => {\n  expectTypeOf<string>().toEqualTypeOf<number>();\n});\n',
      "tests/passing.test.ts": 'import { expectTypeOf, test } from "vitest";\ntest("passing", () => {\n  expectTypeOf<number>().toEqualTypeOf<number>();\n});\n',
      "tests/fixtures/ignored.test.ts": 'import { expectTypeOf, test } from "vitest";\ntest("ignored", () => {\n  expectTypeOf<string>().toEqualTypeOf<number>();\n});\n',
    });

    mkdirSync(project.resolve("node_modules/.bin"), {
      recursive: true,
    });

    symlinkSync(typescriptPackage, project.resolve("node_modules/typescript"));

    symlinkSync(vitestPackage, project.resolve("node_modules/vitest"));

    symlinkSync(
      "../typescript/bin/tsc",
      project.resolve("node_modules/.bin/tsc"),
    );

    const config = await loadConfig(project.root);

    const vitestConfig = await createVitestConfig(config, {
      command: "serve",
      mode: "test",
    });

    expect(vitestConfig.test?.typecheck?.tsconfig).toBe(
      project.resolve("tests/tsconfig.json"),
    );

    const vitest = await startVitest(
      "test",
      [],
      {
        root: project.root,
        config: false,
        run: true,
        watch: false,
        reporters: [],
        exclude: vitestConfig.test?.exclude ?? [],
        typecheck: {
          ...vitestConfig.test?.typecheck,
          enabled: true,
        },
      },
      {},
      {
        stderr: new Writable({
          write(_chunk, _encoding, callback) {
            callback();
          },
        }),
      },
    );

    try {
      const files = vitest.state.getFiles();

      expect(
        toSorted(
          map(files, ({ name, meta, result }) => {
            return `${name} ${meta.typecheck === true ? "typecheck" : "runtime"} ${result?.state}`;
          }),
        ),
      ).toEqual([
        "tests/failing.test.ts runtime pass",
        "tests/failing.test.ts typecheck fail",
        "tests/passing.test.ts runtime pass",
        "tests/passing.test.ts typecheck pass",
      ]);

      const errors = flatMap(files, (file) => {
        return flatMap(file.tasks, (task) => {
          return task.result?.errors ?? [];
        });
      });

      expect(
        toolkitJoin(
          map(errors, ({ message }) => {
            return message;
          }),
          "\n",
        ),
      ).toContain("Expected number, Actual string");
    } finally {
      await vitest.close();

      process.exitCode = undefined;
    }
  });
});

describe("createVitestConfig with a renamed base tsconfig", () => {
  test("receives the configured base tsconfig", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": 'export default { typescript: { tsconfig: { path: "tsconfig.base.json" } } };\n',
      "tsconfig.base.json": "{}",
    });

    const reporter = createTestReporter();

    const config = await loadConfig(project.root, { reporter });

    const vitestConfig = createVitestConfig(config, {
      command: "serve",
      mode: "test",
    });

    expect((await vitestConfig).tsconfig).toBe(
      join(project.root, "tsconfig.base.json"),
    );

    expect(reporter.warnings).toContain(
      "The base tsconfig tsconfig.base.json is not named tsconfig.json, the only name editors and typed lint discover",
    );
  });
});

describe("createVitestConfig in a Git repository", () => {
  test("excludes what Git ignores, through info/exclude too", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "tests/a.test.ts": "\n",
      "worktrees/copy/tests/a.test.ts": "\n",
    });

    execFileSync("git", ["init", "--quiet"], {
      cwd: project.root,
      stdio: "pipe",
    });

    project.write(".git/info/exclude", "worktrees/\n");

    const vitestConfig = await createVitestConfig(
      await loadConfig(project.root),
      {
        command: "serve",
        mode: "test",
      },
    );

    expect(vitestConfig.test?.exclude).toContain("worktrees/**");
    expect(vitestConfig.test?.exclude).not.toContain("tests/**");
  });
});

describe("createVitestConfig with workspaces", () => {
  test("collects the tests of the root and of each workspace with a tests environment, by its own patterns, whatever the traits", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "app", "type": "module" }',
      "engrenage.config.ts": `export default { workspaces: { globs: { "theme": { name: "@scope/theme" }, "packages/one": { name: "@scope/one", tests: { suffix: ".spec" }, environments: { src: { execution: { syntax: "2026-10" } } } } } } };\n`,
      "tests/root.test.ts": 'import { test } from "vitest";\ntest("root", () => {});\n',
      "theme/.workspace.json": "{}",
      "theme/src/index.ts": "",
      "theme/src/node.test.ts": 'import { test } from "node:test";\ntest("node", () => {});\n',
      "packages/one/.workspace.json": "{}",
      "packages/one/src/index.ts": "",
      "packages/one/tests/one.spec.ts": 'import { test } from "vitest";\ntest("one", () => {});\n',
    });

    const vitestConfig = await createVitestConfig(
      await loadConfig(project.root),
      {
        command: "serve",
        mode: "test",
      },
    );

    expect(vitestConfig.test?.exclude).toEqual(
      expect.arrayContaining(["theme/**", "packages/one/**"]),
    );

    const vitest = await startVitest(
      "test",
      [],
      {
        root: project.root,
        config: false,
        run: true,
        watch: false,
        reporters: [],
      },
      vitestConfig,
    );

    try {
      expect(listRunFiles(vitest)).toEqual([
        "@scope/one tests/one.spec.ts pass",
        "app tests/root.test.ts pass",
      ]);
    } finally {
      await vitest.close();

      process.exitCode = undefined;
    }
  });

  function createScopedProject(
    files: Record<string, string>,
    appOptions: readonly string[] = [],
  ): ReturnType<typeof createTemporaryProject> {
    return createTemporaryProject({
      "package.json": JSON.stringify({ name: "root", type: "module" }),
      "pnpm-workspace.yaml": "packages:\n  - app\n",
      "engrenage.config.ts": toolkitJoin(
        [
          "export default {",
          `  tests: { roles: ${JSON.stringify([testsetup()])} },`,
          "  define: { values: { __ROOT__: true } },",
          "  workspaces: {",
          "    globs: {",
          "      app: {",
          '        name: "app",',
          ...appOptions,
          `        tests: { roles: ${JSON.stringify([testsetup()])} },`,
          '        define: { values: { __APP__: "app" } },',
          "      },",
          "    },",
          "  },",
          "};",
          "",
        ],
        "\n",
      ),
      "app/.workspace.json": "{}",
      "app/package.json": JSON.stringify({ name: "app", type: "module" }),
      ...files,
    });
  }

  async function runScopedProject<Result>(
    project: ReturnType<typeof createTemporaryProject>,
    read: (vitest: Vitest) => Result,
    options?: Options,
  ): Promise<Result> {
    vi.stubEnv("VITEST", "true");

    const vitestConfig = await defineVitestConfig.at(project.root)(options)({
      command: "serve",
      mode: "test",
    });

    const vitest = await startVitest(
      "test",
      [],
      {
        root: project.root,
        config: false,
        run: true,
        watch: false,
        reporters: [],
      },
      vitestConfig,
    );

    try {
      return read(vitest);
    } finally {
      await vitest.close();

      process.exitCode = undefined;
    }
  }

  test("defines in each scope's project only that scope's globals", async () => {
    const project = createScopedProject({
      "tests/root.test.ts": toolkitJoin(
        [
          'import { expect, test } from "vitest";',
          'test("root", () => {',
          "  expect(__ROOT__).toBe(true);",
          '  expect(typeof __APP__).toBe("undefined");',
          "});",
          "",
        ],
        "\n",
      ),
      "app/tests/app.test.ts": toolkitJoin(
        [
          'import { expect, test } from "vitest";',
          'test("app", () => {',
          '  expect(__APP__).toBe("app");',
          '  expect(typeof __ROOT__).toBe("undefined");',
          "});",
          "",
        ],
        "\n",
      ),
    });

    vi.stubEnv("VITEST", "true");

    const vitestConfig = await defineVitestConfig.at(project.root)()({
      command: "serve",
      mode: "test",
    });

    const [rootProject, appProject] = vitestConfig.test?.projects ?? [];

    expect(vitestConfig.define).toEqual({ __ROOT__: "true" });

    expect(rootProject).toEqual({
      extends: true,
      test: { name: "root" },
    });

    expect(appProject).toMatchObject({
      extends: false,
      root: project.resolve("app"),
      define: { __APP__: '"app"' },
      test: { name: "app" },
    });

    expect(await runScopedProject(project, listRunFiles)).toEqual([
      "app tests/app.test.ts pass",
      "root tests/root.test.ts pass",
    ]);
  });

  test("loads a workspace's setup file for its own tests only", async () => {
    const loaded = toolkitJoin(
      [
        'import { expect, test } from "vitest";',
        'test("setup", () => {',
        "  expect(globalThis.loaded).toEqual([SCOPE]);",
        "});",
        "",
      ],
      "\n",
    );

    const project = createScopedProject({
      "tests/setup.ts": 'globalThis.loaded = [...(globalThis.loaded ?? []), "root"];\n',
      "tests/root.test.ts": loaded.replace("SCOPE", '"root"'),
      "app/tests/setup.ts": 'globalThis.loaded = [...(globalThis.loaded ?? []), "app"];\n',
      "app/tests/app.test.ts": loaded.replace("SCOPE", '"app"'),
    });

    expect(await runScopedProject(project, listRunFiles)).toEqual([
      "app tests/app.test.ts pass",
      "root tests/root.test.ts pass",
    ]);
  });

  test("runs a workspace with the run's options and the Vite config its own file resolves", async () => {
    const pluginName = "app:virtual";

    const project = createScopedProject({
      "app/vite.config.ts": "export default globalThis.__appViteConfig__;\n",
      "tests/extra.ts": "",
      "tests/root.test.ts": 'import { test } from "vitest";\ntest("root", () => {});\n',
      "app/tests/app.test.ts": toolkitJoin(
        [
          'import { expect, test } from "vitest";',
          'import value from "virtual:app";',
          'test("app", () => {',
          '  expect(value).toBe("app");',
          '  expect(__APP__).toBe("app");',
          "});",
          "",
        ],
        "\n",
      ),
    });

    vi.stubGlobal(
      "__appViteConfig__",
      defineViteConfig.at(project.resolve("app"))(undefined, {
        plugins: [
          {
            name: pluginName,
            resolveId(id) {
              return id === "virtual:app" ? "\0virtual:app" : undefined;
            },
            load(id) {
              return id === "\0virtual:app"
                ? 'export default "app";'
                : undefined;
            },
          },
        ],
      }),
    );

    const run = await runScopedProject(
      project,
      (vitest) => {
        return {
          files: listRunFiles(vitest),
          projects: toSorted(
            map(vitest.projects, ({ name, config, vite }) => {
              const plugins = filter(vite.config.plugins, (plugin) => {
                return plugin.name === pluginName;
              });

              return `${name} isolate:${config.isolate} plugins:${plugins.length} setup:${config.setupFiles.length}`;
            }),
          ),
        };
      },
      {
        isolate: false,
        setupFiles: ["tests/extra.ts"],
      },
    );

    expect(run).toEqual({
      files: ["app tests/app.test.ts pass", "root tests/root.test.ts pass"],
      projects: [
        "app isolate:false plugins:1 setup:0",
        "root isolate:false plugins:0 setup:1",
      ],
    });
  });

  test("leaves out a workspace file's own test option, holding engrenage's Vitest config once", async () => {
    const project = createScopedProject(
      {
        "app/vite.config.ts": "export default globalThis.__appViteConfig__;\n",
        "app/tests/workspace.ts": "",
        "app/tests/app.test.ts": 'import { test } from "vitest";\ntest("app", () => {});\n',
      },
      ['        build: { outDir: "dist" },'],
    );

    vi.stubGlobal(
      "__appViteConfig__",
      defineViteConfig.at(project.resolve("app"))({
        test: createVitestLayer({
          setupFiles: ["tests/workspace.ts"],
        }),
      }),
    );

    const run = await runScopedProject(project, (vitest) => {
      return toSorted(
        map(vitest.projects, ({ name, config, vite }) => {
          const guards = filter(vite.config.plugins, (plugin) => {
            return startsWith(plugin.name, "engrenage:");
          });

          return `${name} ${toolkitJoin(
            map(guards, ({ name }) => {
              return name;
            }),
            ",",
          )} setup:${config.setupFiles.length}`;
        }),
      );
    });

    expect(run).toEqual([
      "app engrenage:out-dir-guard,engrenage:config-restart,engrenage:environment-runtimes setup:0",
      "root engrenage:config-restart,engrenage:environment-runtimes setup:0",
    ]);
  });
});
