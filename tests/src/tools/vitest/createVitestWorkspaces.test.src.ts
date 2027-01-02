import { afterEach, describe, expect, test, vi } from "vitest";
import { startVitest, type Vitest } from "vitest/node";

import {
  filter,
  map,
  join as toolkitJoin,
  toSorted,
} from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { testsetup } from "#project/roles";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { defineViteConfig } from "#tools/vite/config/defineViteConfig";
import { defineVitestConfig } from "#tools/vitest/config/defineVitestConfig";
import { createVitestConfig } from "#tools/vitest/operations/createVitestConfig.ts";
import { createVitestLayer } from "#tools/vitest/operations/createVitestLayer.ts";
import type { Options } from "#tools/vitest/types";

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
