import { readdirSync } from "node:fs";
import { join } from "node:path";

import { createBuilder, mergeConfig, resolveConfig } from "vite";
import { describe, expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";
import type { Reporter } from "@auaust/extendo/reports";

import { resolveBuildTarget, type Runtime } from "#project/baseline";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createViteConfig } from "#tools/vite/operations/createViteConfig.ts";

const viteManifest = JSON.stringify({
  type: "module",
  devDependencies: { vite: "*" },
});

async function loadProject(
  config: Record<string, unknown>,
  files: Record<string, string> = {},
  reporter: Reporter = createTestReporter(),
) {
  const project = createTemporaryProject({
    "package.json": '{ "type": "module" }',
    "engrenage.config.ts": `export default ${JSON.stringify(config)};\n`,
    ...files,
  });

  return await loadConfig(project.root, { reporter });
}

describe("createViteConfig", () => {
  test.each([
    [
      "keepNames",
      {
        build: { minify: "keepNames" },
      },
      true,
      true,
    ],
    [
      "true",
      {
        build: { minify: true },
      },
      true,
      false,
    ],
    [
      "false",
      {
        build: { minify: false },
      },
      false,
      false,
    ],
  ])(
    "maps build.minify %s to minification and kept names",
    async (_name, config, minify, keepNames) => {
      expect(
        await createViteConfig(await loadProject(config), {
          isTesting: false,
        }),
      ).toMatchObject({
        build: {
          minify,
          rolldownOptions: {
            output: { keepNames },
          },
        },
      });
    },
  );

  test.each([
    [
      "an unpublished",
      {
        traits: { disable: ["published"] },
      },
      true,
    ],
    [
      "a published",
      {
        preset: "library",
      },
      false,
    ],
  ])(
    "sets publicDir for %s project with a public directory",
    async (_name, config, served) => {
      const loaded = await loadProject(config, {
        "public/robots.txt": "",
      });

      expect(
        await createViteConfig(loaded, { isTesting: false }),
      ).toMatchObject({
        publicDir: served ? join(loaded.context.root, "public") : false,
      });
    },
  );

  test("anchors root at src and the output at the project root", async () => {
    const reporter = createTestReporter();

    const config = await loadProject(
      {
        build: { outDir: "dist" },
      },
      {
        "package.json": viteManifest,
        "src/index.html": "",
      },
      reporter,
    );

    const { root } = config.context;

    const vite = await createViteConfig(config, { isTesting: false });

    expect(vite).toMatchObject({
      root: join(root, "src"),
      envDir: root,
      build: { outDir: join(root, "dist") },
    });

    expect(mergeConfig(vite, { root }).build?.outDir).toBe(join(root, "dist"));

    await resolveConfig(mergeConfig(vite, { configFile: false }), "build");

    expect(reporter.warnings).toContainEqual(
      expect.stringContaining("environments.src.execution.syntax is not set"),
    );
  });

  test("keeps the project root under tests", async () => {
    const reporter = createTestReporter();

    const config = await loadProject(
      {},
      { "package.json": viteManifest, "src/index.html": "" },
      reporter,
    );

    const vite = await createViteConfig(config, { isTesting: true });

    expect(vite.root).toBe(config.context.root);

    await resolveConfig(mergeConfig(vite, { configFile: false }), "serve");

    expect(reporter.warnings).toContainEqual(
      expect.stringContaining("environments.src.execution.syntax is not set"),
    );
  });

  test("falls back to the project root outside tests with several src.dirs", async () => {
    const config = await loadProject(
      {
        src: { dirs: ["src", "app"] },
      },
      {
        "package.json": viteManifest,
        "src/index.html": "",
        "app/index.html": "",
      },
    );

    const vite = await createViteConfig(config, { isTesting: false });

    expect(vite.root).toBe(config.context.root);

    expect(vite.envDir).toBe(config.context.root);
  });

  test("targets the same browsers as tsdown for a baseline", async () => {
    const config = await loadProject(
      {
        environments: {
          src: {
            execution: { syntax: "2026-10" },
          },
        },
      },
      {
        "package.json": viteManifest,
        "src/index.ts": "",
      },
    );

    const runtime = (await config.resolve("environments.execution")).src
      ?.runtime;

    if (runtime === undefined) {
      throw new Error("expected a source runtime");
    }

    const vite = await resolveConfig(
      mergeConfig(await createViteConfig(config, { isTesting: false }), {
        configFile: false,
      }),
      "build",
    );

    expect(vite.environments.client?.build.target).toEqual(
      resolveBuildTarget(runtime),
    );
  });

  test("targets each environment named after an engrenage one by its runtime, and the others by the root's", async () => {
    const config = await loadProject(
      {
        environments: {
          src: {
            execution: { globals: "isomorphic", syntax: "2026-10" },
          },
          main: {
            preset: "src",
            dirs: ["src/main"],
            execution: { globals: "node", syntax: 24 },
          },
          preload: {
            preset: "src",
            dirs: ["src/preload"],
            execution: { globals: "browser", syntax: "2026-10" },
          },
        },
      },
      {
        "package.json": viteManifest,
        "src/index.html": "",
        "src/main/index.ts": "",
        "src/preload/index.ts": "",
      },
    );

    const execution = await config.resolve("environments.execution");

    const vite = await resolveConfig(
      mergeConfig(await createViteConfig(config, { isTesting: false }), {
        configFile: false,
        environments: {
          main: {},
          preload: {},
          worker: {
            consumer: "server",
            build: { target: "es2024" },
          },
        },
      }),
      "build",
    );

    const { client, main, preload, worker } = vite.environments;

    expect({
      client: [client?.consumer, client?.build.target],
      main: [main?.consumer, main?.build.target],
      preload: [preload?.consumer, preload?.build.target],
      worker: [worker?.consumer, worker?.build.target],
    }).toEqual({
      client: ["client", targetOf(execution.src?.runtime)],
      main: ["server", ["node24"]],
      preload: ["client", targetOf(execution.preload?.runtime)],
      worker: ["server", "es2024"],
    });
  });

  test("targets each other environment and the client by the engrenage environment holding their inputs", async () => {
    const config = await loadProject(
      {
        environments: {
          src: {
            dirs: ["src"],
            execution: { globals: "isomorphic", syntax: "2026-10" },
          },
          main: {
            preset: "src",
            dirs: ["main"],
            execution: { globals: "node", syntax: 24 },
          },
          preload: {
            preset: "src",
            dirs: ["preload"],
            execution: { globals: "browser", syntax: "2026-10" },
          },
          renderer: {
            preset: "src",
            dirs: ["renderer"],
            execution: { globals: "browser", syntax: "2026-04" },
          },
        },
        src: {
          dirs: ["src", "main", "preload", "renderer"],
        },
      },
      {
        "package.json": viteManifest,
        "src/index.ts": "",
        "main/index.ts": "",
        "preload/index.ts": "",
        "renderer/index.html": "",
      },
    );

    const execution = await config.resolve("environments.execution");

    const vite = await resolveConfig(
      mergeConfig(await createViteConfig(config, { isTesting: false }), {
        configFile: false,
        build: {
          rolldownOptions: { input: "renderer/index.html" },
        },
        environments: {
          electron_main: {
            build: {
              lib: { entry: "main/index.ts" },
            },
          },
          electron_preload: {
            consumer: "server",
            build: {
              rolldownOptions: {
                input: { preload: "preload/index.ts" },
              },
            },
          },
        },
      }),
      "build",
    );

    const { client, electron_main, electron_preload } = vite.environments;

    expect({
      client: client?.build.target,
      electron_main: [electron_main?.consumer, electron_main?.build.target],
      electron_preload: [
        electron_preload?.consumer,
        electron_preload?.build.target,
      ],
    }).toEqual({
      client: targetOf(execution.renderer?.runtime),
      electron_main: ["server", ["node24"]],
      electron_preload: ["server", targetOf(execution.preload?.runtime)],
    });
  });

  test.each([
    [
      "runs no engrenage environment",
      {
        build: {
          lib: { entry: "../outside/index.ts" },
        },
      },
      "runs no engrenage environment",
    ],
    [
      "has inputs in several engrenage environments",
      {
        build: {
          rolldownOptions: { input: ["index.ts", "main/index.ts"] },
        },
      },
      "has inputs in the engrenage environments",
    ],
  ])(
    "fails the build of a Vite environment that %s",
    async (_name, environment, message) => {
      const config = await loadProject(
        {
          environments: {
            main: {
              preset: "src",
              dirs: ["src/main"],
              execution: { globals: "node", syntax: 24 },
            },
          },
        },
        {
          "package.json": viteManifest,
          "src/index.ts": "",
          "src/main/index.ts": "",
          "outside/index.ts": "",
        },
      );

      const vite = mergeConfig(
        await createViteConfig(config, { isTesting: false }),
        {
          configFile: false,
          environments: { electron: environment },
        },
      );

      await expect(resolveConfig(vite, "build")).rejects.toThrow(message);
    },
  );

  test("leaves a Vite environment it cannot map to Vite outside builds", async () => {
    const config = await loadProject(
      {},
      {
        "package.json": viteManifest,
        "src/index.ts": "",
      },
    );

    const vite = await resolveConfig(
      mergeConfig(await createViteConfig(config, { isTesting: true }), {
        configFile: false,
        environments: {
          __vitest__: {},
        },
      }),
      "serve",
    );

    expect(vite.environments.__vitest__?.consumer).toBe("server");
  });

  test("copies the static directory without its structure files into every environment's output", async () => {
    const loaded = await loadProject(
      {
        environments: {
          src: {
            execution: { syntax: "2026-10" },
          },
        },
      },
      {
        "package.json": viteManifest,
        "src/index.html": '<script type="module" src="./index.ts"></script>',
        "src/index.ts": "console.log(1);\n",
        "src/worker.ts": "console.log(2);\n",
        "public/.gitkeep": "",
        "public/.namespace.json": "{}",
        "public/.well-known/.gitkeep": "",
        "public/.well-known/a.txt": "a",
        "public/b.txt": "b",
      },
    );

    const { root } = loaded.context;

    const builder = await createBuilder(
      mergeConfig(await createViteConfig(loaded, { isTesting: false }), {
        configFile: false,
        logLevel: "silent",
        environments: {
          worker: {
            consumer: "server",
            build: {
              copyPublicDir: true,
              outDir: join(root, "dist-worker"),
              target: "es2024",
              rolldownOptions: { input: join(root, "src/worker.ts") },
            },
          },
        },
        builder: {},
      }),
    );

    await builder.buildApp();

    for (const directory of ["dist", "dist-worker"]) {
      const files = readdirSync(join(root, directory), {
        recursive: true,
        encoding: "utf-8",
      });

      expect(files).toEqual(
        expect.arrayContaining([join(".well-known", "a.txt"), "b.txt"]),
      );

      expect(
        filter(files, (file) => /\.(?:gitkeep|namespace\.json)$/.test(file)),
      ).toEqual([]);
    }
  });

  test("leaves every environment's target to a top-level one the config states", async () => {
    const config = await loadProject(
      {
        environments: {
          main: {
            preset: "src",
            dirs: ["src/main"],
            execution: { globals: "node", syntax: 24 },
          },
        },
      },
      {
        "package.json": viteManifest,
        "src/index.html": "",
        "src/main/index.ts": "",
      },
    );

    const vite = await resolveConfig(
      mergeConfig(await createViteConfig(config, { isTesting: false }), {
        configFile: false,
        build: {
          target: "es2024",
        },
        environments: {
          main: {},
        },
      }),
      "build",
    );

    expect({
      client: vite.environments.client?.build.target,
      main: vite.environments.main?.build.target,
    }).toEqual({
      client: "es2024",
      main: "es2024",
    });
  });
});

function targetOf(runtime: Runtime | undefined): string[] {
  if (runtime === undefined) {
    throw new Error("expected a runtime");
  }

  return resolveBuildTarget(runtime);
}
