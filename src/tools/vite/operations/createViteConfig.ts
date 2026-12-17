import { join, posix } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { isNonEmptyArray } from "@auaust/toolkit/array";
import { defined, getOwn } from "@auaust/toolkit/object";

import { project as pluginPrefix } from "#constants";
import {
  isWithin,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { emittedManifestFile } from "#project/build/constants";
import { relativeToScope, type LoadedConfig } from "#project/config";
import {
  createDefine,
  listEntriesRuntimes,
  resolveDirectoryEnvironment,
  type ResolvedSource,
} from "#project/environments";
import { listImportedScopes } from "#project/structure";
import { createEmittedManifestPlugin } from "#tools/vite/plugins/createEmittedManifestPlugin.ts";
import { createEnvironmentRuntimesPlugin } from "#tools/vite/plugins/createEnvironmentRuntimesPlugin.ts";
import type { Runtime } from "#project/baseline";
import type { Config } from "#tools/vite/types";
import type { Directories, Directory } from "#types";

function resolveScopeDirectory(
  config: LoadedConfig,
  directory: Directory,
): Directory {
  return resolveWithin(
    config.context.root,
    relativeToScope(config.context, directory),
  );
}

function resolveOnlyDirectory(
  config: LoadedConfig,
  dirs: Directories,
  failure: string,
): Directory | undefined {
  const [directory, ...others] = dirs;

  if (directory === undefined) {
    return;
  }

  if (isNonEmptyArray(others)) {
    throw new Error(failure);
  }

  return resolveScopeDirectory(config, directory);
}

/**
 * The runtime of the environment covering `root`, else the one every environment
 * on the package entries shares; `undefined` when neither resolves.
 */
async function resolveRootRuntime(
  config: LoadedConfig,
  root: Directory,
): Promise<Runtime | undefined> {
  const { context } = config;

  const environment = isWithin(context.root, root)
    ? await resolveDirectoryEnvironment(
        config,
        posix.join(context.scopeDir, relativeWithin(context.root, root)),
      )
    : undefined;

  if (environment !== undefined) {
    const execution = await config.resolve("environments.execution");

    return getOwn(execution, environment)?.runtime;
  }

  const [first, ...others] = await listEntriesRuntimes(config);

  return others.every(({ runtime }) => {
    return isDeepStrictEqual(runtime, first?.runtime);
  })
    ? first?.runtime
    : undefined;
}

function resolveViteRoot(
  config: LoadedConfig,
  source: ResolvedSource,
  isTesting: boolean,
): Directory {
  const [directory, ...others] = source.dirs;

  if (
    isTesting ||
    !source.active ||
    directory === undefined ||
    isNonEmptyArray(others)
  ) {
    return config.context.root;
  }

  return resolveScopeDirectory(config, directory);
}

/**
 * Builds the Vite config of a loaded config: tsconfig paths, defined globals,
 * public directory, build output, emptied only when `build.clean` is `all`, and
 * root, the src environment's single active directory, else the scope's root.
 * Output and env directories stay absolute, so a native `root` never moves
 * them. Each Vite environment named after an engrenage environment runs as its
 * execution states, and the others take the runtime of the root's environment.
 *
 * @throws {Error} The static environment has several directories.
 */
export async function createViteConfig(
  config: LoadedConfig,
  {
    isTesting,
  }: {
    /**
     * Roots the config at the project root and drops build-only globals instead
     * of test-only ones.
     */
    isTesting: boolean;
  },
): Promise<Config> {
  const root = config.context.root;

  const { sourcemap, clean, minify } = await config.resolve("build");

  const outDir = await config.resolve("build.outDir");

  const tsconfig = await config.resolve("tsconfigPath");

  const resources = await config.resolve("resources");

  const source = await config.resolve("src");

  const execution = await config.resolve("environments.execution");

  return {
    root: resolveViteRoot(config, source, isTesting),
    envDir: root,
    publicDir: await resolvePublicDir(config),
    ...defined({ tsconfig }),
    define: await createDefine(config, {
      isTesting,
      imported: await listImportedScopes(config),
    }),
    plugins: [
      createEnvironmentRuntimesPlugin(`${pluginPrefix}:environment-runtimes`, {
        execution,
        async resolveRootRuntime(viteRoot) {
          return resolveRootRuntime(config, viteRoot);
        },
      }),
      ...(clean === "emitted" && outDir !== undefined
        ? [
            createEmittedManifestPlugin(`${pluginPrefix}:emitted-manifest`, {
              manifest: join(resources.path("cache.vite"), emittedManifestFile),
              outDir: resolveWithin(root, outDir),
            }),
          ]
        : []),
    ],
    resolve: {
      tsconfigPaths: true,
    },
    build: {
      ...(outDir === undefined
        ? {}
        : {
            outDir: resolveWithin(root, outDir),
          }),
      emptyOutDir: clean === "all",
      sourcemap,
      minify: minify !== false,
      rolldownOptions: {
        output: {
          keepNames: minify === "keepNames",
        },
      },
    },
  };
}

async function resolvePublicDir(
  config: LoadedConfig,
): Promise<Directory | false> {
  const { dirs } = await config.resolve("static");

  return (
    resolveOnlyDirectory(
      config,
      dirs,
      `Vite serves a single static directory, but \`static.dirs\` lists ${dirs.length}`,
    ) ?? false
  );
}
