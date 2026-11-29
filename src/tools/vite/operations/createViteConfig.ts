import { join, posix } from "node:path";

import { isNonEmptyArray } from "@auaust/toolkit/array";

import { project as pluginPrefix } from "#constants";
import { resolveWithin } from "#foundation/filesystem/index";
import { resolveBuildTarget } from "#project/baseline/index";
import { emittedManifestFile } from "#project/build/constants";
import {
  createDefine,
  resolveEntriesRuntime,
  type ResolvedSource,
} from "#project/environments/index";
import { listImportedScopes } from "#project/structure/index";
import { createEmittedManifestPlugin } from "#tools/vite/plugins/createEmittedManifestPlugin";
import type { LoadedConfig } from "#project/config/index";
import type { Config } from "#tools/vite/types/Config";
import type { Directories } from "#types/Directories";
import type { Directory } from "#types/Directory";

// @debt environment dirs stay project-root-relative while a scope's `context.root` is its own directory, so each consumer rebases them; the scope config could resolve them itself
function resolveScopeDirectory(
  config: LoadedConfig,
  directory: Directory,
): Directory {
  const { root, scopeDir } = config.context;

  return resolveWithin(root, posix.relative(scopeDir, directory));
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
 * Output and env directories stay absolute, so a native `root` never moves them.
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

  const runtime = await resolveEntriesRuntime(config);

  return {
    root: resolveViteRoot(config, source, isTesting),
    envDir: root,
    publicDir: await resolvePublicDir(config),
    ...(tsconfig === undefined
      ? {}
      : {
          tsconfig,
        }),
    define: await createDefine(config, {
      isTesting,
      imported: await listImportedScopes(config),
    }),
    ...(clean === "emitted" && outDir !== undefined
      ? {
          plugins: [
            createEmittedManifestPlugin(`${pluginPrefix}:emitted-manifest`, {
              manifest: join(resources.path("cache.vite"), emittedManifestFile),
              outDir: resolveWithin(root, outDir),
            }),
          ],
        }
      : {}),
    resolve: {
      tsconfigPaths: true,
    },
    build: {
      ...(outDir === undefined
        ? {}
        : {
            outDir: resolveWithin(root, outDir),
          }),
      ...(runtime === undefined
        ? {}
        : {
            target: resolveBuildTarget(runtime),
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
