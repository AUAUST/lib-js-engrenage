import { realpath } from "node:fs/promises";

import { configDefaults, coverageConfigDefaults } from "vitest/config";

import { flatMap } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";
import type { Maybe } from "@auaust/toolkit/types";

import { noRoles } from "#batiment/roles/constants";
import { filesIn, resolve } from "#foundation/filesystem/index";
import { validate } from "#foundation/options/index";
import {
  composeTestsPatterns,
  resolveEnvironmentTsconfig,
} from "#project/environments/index";
import { resolveDistTsconfig } from "#tools/typescript/index";
import { optionsSchema } from "#tools/vitest/config/schemas/optionsSchema";
import {
  buildMode,
  defaultCoverageProvider,
  outDirGuard,
  pluginPrefix,
  sourceGuard,
  vitestTestExtension,
} from "#tools/vitest/constants";
import { findSetupFiles } from "#tools/vitest/operations/findSetupFiles";
import { createOutDirGuard } from "#tools/vitest/plugins/createOutDirGuard";
import { createSourceGuard } from "#tools/vitest/plugins/createSourceGuard";
import type { LoadedConfig } from "#project/config/index";
import type { ConfigEnv, Plugin } from "#tools/vite/index";
import type { Config } from "#tools/vitest/types/Config";
import type { Options } from "#tools/vitest/types/Options";
import type { Directory } from "#types/Directory";

type PluginSwitches = NonNullable<Options["plugins"]>;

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
      sourceDirs: source.dirs.map((dir) => resolve(root, dir)),
    }),
  ];
}

async function listScopeTestPatterns(
  config: LoadedConfig,
  testsBuild: boolean,
): Promise<string[]> {
  const tests = await config.resolve("tests");

  const option = await config.resolve("tests.options");

  const vitestPatterns = composeTestsPatterns(option, vitestTestExtension);

  return [
    ...unique([
      ...tests.patterns.plain,
      ...(testsBuild ? tests.patterns.dist : tests.patterns.source),
      ...vitestPatterns.plain,
      ...(testsBuild ? vitestPatterns.dist : vitestPatterns.source),
    ]),
  ];
}

/**
 * The test file patterns of the root scope and of each workspace whose tests
 * environment is active, each by its own options, and the workspaces whose tests
 * environment is inactive, which Vitest runs none of.
 */
async function createTestsPatterns(
  config: LoadedConfig,
  testsBuild: boolean,
): Promise<{ include: string[]; excludedDirs: Directory[] }> {
  const groups = await config.resolve("workspaces");

  const workspaces = await Promise.all(
    flatMap(groups, ({ dirs }) => dirs).map(async (dir) => {
      const scoped = await config.context.scope(dir);

      const { active } = await scoped.resolve("tests");

      return {
        dir,
        active,
        patterns: active ? await listScopeTestPatterns(scoped, testsBuild) : [],
      };
    }),
  );

  // @debt the root patterns reach into every workspace, so an active workspace's files matching them run even when its own patterns differ; a Vitest project per scope would bound each to its own
  return {
    include: [
      ...unique([
        ...(await listScopeTestPatterns(config, testsBuild)),
        ...flatMap(workspaces, ({ dir, patterns }) => filesIn(dir, patterns)),
      ]),
    ],
    excludedDirs: workspaces
      .filter(({ active }) => !active)
      .map(({ dir }) => dir),
  };
}

/**
 * Builds the Vitest config of a loaded config, testing sources, or the build
 * output in `build` mode, with guards against importing the other.
 *
 * @throws {Error} An option is invalid, or in `build` mode, the dist tsconfig
 * engrenage owns does not exist.
 */
export async function createVitestConfig(
  config: LoadedConfig,
  { mode }: ConfigEnv,
  options?: Maybe<Options>,
): Promise<Config> {
  const roles = await config.resolve("environmentRoles");

  const {
    plugins,
    isolate,
    restoreMocks = !isolate,
    setupFiles: addedSetupFiles = [],
  } = validate(optionsSchema, options ?? {}, "Vitest options");

  // @debt only the root tests environment's setup files load, never a workspace's, as one config runs every scope's tests
  const discoveredSetupFiles = await findSetupFiles({
    tests: await config.resolve("tests"),
    roles: roles.tests ?? noRoles,
    filesystem: config.context.filesystem,
  });

  const setupFiles = [...unique([...discoveredSetupFiles, ...addedSetupFiles])];

  const testsBuild = mode === buildMode;

  const tests = await config.resolve("tests");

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

  const {
    include,
    excludedDirs,
  } = await createTestsPatterns(config, testsBuild);

  const [
    { fixtures },
    git,
  ] = await Promise.all([config.resolve("files"), config.resolve("git")]);

  const exclude = [
    ...configDefaults.exclude,
    ...(await git.ignored),
    ...fixtures,
    ...filesIn(excludedDirs, "**"),
  ];

  return {
    ...(tsconfig === undefined
      ? {}
      : {
          tsconfig,
        }),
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
      coverage: {
        provider: defaultCoverageProvider,
        exclude: [
          ...coverageConfigDefaults.exclude,
          ...tests.patterns.source,
          ...tests.patterns.dist,
        ],
        reportsDirectory: tests.coverageDir,
      },
      typecheck: {
        include: [...unique([...configDefaults.typecheck.include, ...include])],
        exclude,
        ...(typecheckTsconfig === undefined
          ? {}
          : { tsconfig: typecheckTsconfig }),
      },
    },
  };
}
