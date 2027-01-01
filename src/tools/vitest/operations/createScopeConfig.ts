import { realpath } from "node:fs/promises";

import { configDefaults } from "vitest/config";
import type { InferOutput } from "valibot";

import { map } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";
import { defined } from "@auaust/toolkit/object";

import { noRoles } from "#batiment/roles/constants";
import { resolve } from "#foundation/filesystem";
import { relativeToScope, type LoadedConfig } from "#project/config";
import { resolveEnvironmentTsconfig } from "#project/environments";
import { resolveDistTsconfig } from "#tools/typescript";
import {
  outDirGuard,
  pluginPrefix,
  sourceGuard,
} from "#tools/vitest/constants";
import { findSetupFiles } from "#tools/vitest/operations/findSetupFiles.ts";
import { listScopeTestGlobs } from "#tools/vitest/operations/listScopeTestGlobs.ts";
import { createOutDirGuard } from "#tools/vitest/plugins/createOutDirGuard.ts";
import { createSourceGuard } from "#tools/vitest/plugins/createSourceGuard.ts";
import type { Plugin } from "#tools/vite";
import type { optionsSchema } from "#tools/vitest/config/schemas/optionsSchema.ts";
import type { Config } from "#tools/vitest/types";
import type { Directory } from "#types";

type ValidatedOptions = InferOutput<typeof optionsSchema>;

type PluginSwitches = ValidatedOptions["plugins"];

async function createSourcePlugins(
  config: LoadedConfig,
  plugins: PluginSwitches,
): Promise<Plugin[]> {
  const outDir = await config.resolve("build.outDir");

  const packageJson = await config.resolve("packageJson");

  const packageName = packageJson.optional.name;

  if (
    plugins[outDirGuard] === false ||
    outDir === undefined ||
    packageName === undefined
  ) {
    return [];
  }

  return [
    createOutDirGuard(`${pluginPrefix}:${outDirGuard}`, {
      packageName,
      outDir: resolve(await realpath(config.context.root), outDir),
    }),
  ];
}

async function createDistPlugins(
  config: LoadedConfig,
  plugins: PluginSwitches,
): Promise<Plugin[]> {
  const traits = await config.resolve("traits");

  if (plugins[sourceGuard] === false || !traits.published) {
    return [];
  }

  const root = await realpath(config.context.root);

  const source = await config.resolve("src");

  return [
    createSourceGuard(`${pluginPrefix}:${sourceGuard}`, {
      sourceDirs: map(source.dirs, (dir) => resolve(root, dir)),
    }),
  ];
}

async function listScopeTestDirs(config: LoadedConfig): Promise<Directory[]> {
  const { dirs } = await config.resolve("tests");

  return map(dirs, (dir) => relativeToScope(config.context, dir));
}

/**
 * The Vitest config of one scope, its paths relative to the scope's root: its
 * own test files, setup files and type checking, leaving out `excludedDirs`.
 */
export async function createScopeConfig(
  config: LoadedConfig,
  testsBuild: boolean,
  {
    plugins,
    isolate,
    restoreMocks = !isolate,
    setupFiles: addedSetupFiles = [],
  }: ValidatedOptions,
  excludedDirs: readonly Directory[],
): Promise<Config> {
  const roles = await config.resolve("environmentRoles");

  const tests = await config.resolve("tests");

  const testDirs = await listScopeTestDirs(config);

  const discoveredSetupFiles = await findSetupFiles({
    dirs: testDirs,
    roles: roles.tests ?? noRoles,
    filesystem: config.context.filesystem,
  });

  const setupFiles = [...unique([...discoveredSetupFiles, ...addedSetupFiles])];

  if (testsBuild) {
    await resolveDistTsconfig(config);
  }

  const tsconfig = await (testsBuild
    ? tests.dist.tsconfig.path
    : config.resolve("tsconfigPath"));

  const checked = testsBuild
    ? tests.dist.tsconfig
    : await resolveEnvironmentTsconfig(config, "tests");

  const typecheckTsconfig = await checked.path;

  const globs = await listScopeTestGlobs(config, testsBuild, excludedDirs);

  const include = [...globs.include];

  const exclude = [...configDefaults.exclude, ...globs.exclude];

  return {
    ...defined({ tsconfig }),
    resolve: {
      tsconfigPaths: !testsBuild,
    },
    plugins: testsBuild
      ? await createDistPlugins(config, plugins)
      : await createSourcePlugins(config, plugins),
    test: {
      include,
      isolate,
      restoreMocks,
      setupFiles,
      exclude,
      typecheck: {
        include: [...unique([...configDefaults.typecheck.include, ...include])],
        exclude,
        ...defined({ tsconfig: typecheckTsconfig }),
      },
    },
  };
}
