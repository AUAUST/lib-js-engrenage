import { coverageConfigDefaults } from "vitest/config";

import { filter, flat, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import type { Maybe } from "@auaust/toolkit/types";

import { filesIn } from "#foundation/filesystem";
import { validate } from "#foundation/options";
import { optionsSchema } from "#tools/vitest/config/schemas/optionsSchema.ts";
import { buildMode, defaultCoverageProvider } from "#tools/vitest/constants";
import { createScopeConfig } from "#tools/vitest/operations/createScopeConfig.ts";
import { createWorkspaceProject } from "#tools/vitest/operations/createWorkspaceProject.ts";
import { resolveProjectName } from "#tools/vitest/operations/resolveProjectName.ts";
import type { LoadedConfig } from "#project/config";
import type { ConfigEnv } from "#tools/vite";
import type { Config, Options } from "#tools/vitest/types";
import type { Directory, Globs } from "#types";

interface TestedWorkspace {
  readonly dir: Directory;
  readonly config: LoadedConfig;
  readonly active: boolean;
}

async function listTestedWorkspaces(
  config: LoadedConfig,
): Promise<TestedWorkspace[]> {
  const groups = await config.resolve("workspaces");

  return awaitAll(
    map(
      flatMap(groups, ({ dirs }) => dirs),
      async (dir) => {
        const scoped = await config.context.scope(dir);

        const { active } = await scoped.resolve("tests");

        return {
          dir,
          config: scoped,
          active,
        };
      },
    ),
  );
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
    map(workspaces, ({ dir }) => dir),
  );

  const tested = filter(workspaces, ({ active }) => active);

  const projects = await awaitAll(
    map(tested, (workspace) => {
      return createWorkspaceProject(
        workspace.config,
        testsBuild,
        env,
        validated,
      );
    }),
  );

  const tests = await config.resolve("tests");

  const workspaceTests = await awaitAll(
    map(tested, async (workspace): Promise<Globs> => {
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
          ...flat(workspaceTests),
        ],
        reportsDirectory: tests.coverageDir,
      },
    },
  };
}
