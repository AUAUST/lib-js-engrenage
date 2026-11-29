import { realpath } from "node:fs/promises";
import { posix } from "node:path";

import { mergeConfig } from "vite";
import {
  configDefaults,
  coverageConfigDefaults,
  type TestProjectInlineConfiguration,
} from "vitest/config";
import type { InferOutput } from "valibot";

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
import {
  createViteConfig,
  loadViteConfigWithoutTest,
  type ConfigEnv,
  type Plugin,
  type Config as ViteConfig,
} from "#tools/vite/index";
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
import type { Config } from "#tools/vitest/types/Config";
import type { Options } from "#tools/vitest/types/Options";
import type { Directory } from "#types/Directory";
import type { Globs } from "#types/Globs";

type ValidatedOptions = InferOutput<typeof optionsSchema>;

type PluginSwitches = ValidatedOptions["plugins"];

interface TestedWorkspace {
  readonly dir: Directory;
  readonly config: LoadedConfig;
  readonly active: boolean;
}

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

// @debt environment dirs stay project-root-relative while a scope's `context.root` is its own directory, so each consumer rebases them; the scope config could resolve them itself
async function listScopeTestDirs(config: LoadedConfig): Promise<Directory[]> {
  const { dirs } = await config.resolve("tests");

  return dirs.map((dir) => posix.relative(config.context.scopeDir, dir));
}

async function listTestedWorkspaces(
  config: LoadedConfig,
): Promise<TestedWorkspace[]> {
  const groups = await config.resolve("workspaces");

  return Promise.all(
    flatMap(groups, ({ dirs }) => dirs).map(async (dir) => {
      const scoped = await config.context.scope(dir);

      const { active } = await scoped.resolve("tests");

      return {
        dir,
        config: scoped,
        active,
      };
    }),
  );
}

/**
 * The Vitest config of one scope, its paths relative to the scope's root: its
 * own test files, setup files and type checking, leaving out `excludedDirs`.
 */
async function createScopeConfig(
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

  const include = await listScopeTestPatterns(config, testsBuild);

  const git = await config.resolve("git");

  const exclude = [
    ...configDefaults.exclude,
    ...(await git.ignored),
    ...filesIn(testDirs, tests.fixtures),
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

async function resolveProjectName(config: LoadedConfig): Promise<string> {
  return (await config.resolve("name")) ?? config.context.scopeDir;
}

/**
 * The Vite config of a workspace's tests: the one its own Vite config
 * file resolves without its `test` option, else engrenage's Vite config
 * for that workspace.
 */
async function resolveWorkspaceViteConfig(
  config: LoadedConfig,
  env: ConfigEnv,
): Promise<ViteConfig> {
  // @debt Vitest never watches the workspace's Vite config file and its dependencies, which Vite's config loading returns, so editing them needs a restart
  const loaded = await loadViteConfigWithoutTest(config.context.root, env);

  return (
    loaded ??
    (await createViteConfig(config, {
      isTesting: true,
    }))
  );
}

/**
 * The Vitest project of a workspace: the Vite config its tests resolve and its
 * Vitest config with the run's options, but the run's own setup files.
 */
async function createWorkspaceProject(
  config: LoadedConfig,
  testsBuild: boolean,
  env: ConfigEnv,
  options: ValidatedOptions,
): Promise<TestProjectInlineConfiguration> {
  const viteConfig = await resolveWorkspaceViteConfig(config, env);

  const scopeConfig = await createScopeConfig(
    config,
    testsBuild,
    {
      ...options,
      setupFiles: [],
    },
    [],
  );

  const merged = mergeConfig(viteConfig, scopeConfig);

  return {
    ...merged,
    extends: false,
    test: {
      ...merged.test,
      name: await resolveProjectName(config),
    },
  };
}

/**
 * Builds the Vitest config of a loaded config, testing sources, or the build
 * output in `build` mode, with guards against importing the other. Each workspace
 * with an active tests environment runs as a Vitest project built from its own
 * config and Vite config file with the run's options, beside the scope's own.
 *
 * @throws {Error} An option is invalid, or in `build` mode, the dist tsconfig
 * engrenage owns does not exist.
 */
export async function createVitestConfig(
  config: LoadedConfig,
  env: ConfigEnv,
  options?: Maybe<Options>,
): Promise<Config> {
  const validated = validate(optionsSchema, options ?? {}, "Vitest options");

  const testsBuild = env.mode === buildMode;

  const workspaces = config.context.scopeDir === "."
    ? await listTestedWorkspaces(config)
    : [];

  const scopeConfig = await createScopeConfig(
    config,
    testsBuild,
    validated,
    workspaces.map(({ dir }) => dir),
  );

  const tested = workspaces.filter(({ active }) => active);

  const projects = await Promise.all(
    tested.map((workspace) => {
      return createWorkspaceProject(
        workspace.config,
        testsBuild,
        env,
        validated,
      );
    }),
  );

  const tests = await config.resolve("tests");

  const workspaceTests = await Promise.all(
    tested.map(async (workspace): Promise<Globs> => {
      const { patterns } = await workspace.config.resolve("tests");

      return filesIn(workspace.dir, [...patterns.source, ...patterns.dist]);
    }),
  );

  return {
    ...scopeConfig,
    test: {
      ...scopeConfig.test,
      ...(projects.length === 0
        ? {}
        : {
            projects: [
              {
                extends: true,
                test: { name: await resolveProjectName(config) },
              },
              ...projects,
            ],
          }),
      coverage: {
        provider: defaultCoverageProvider,
        exclude: [
          ...coverageConfigDefaults.exclude,
          ...tests.patterns.source,
          ...tests.patterns.dist,
          ...workspaceTests.flat(),
        ],
        reportsDirectory: tests.coverageDir,
      },
    },
  };
}
