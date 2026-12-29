import { mergeConfig } from "vite";
import type { InferOutput } from "valibot";
import type { TestProjectInlineConfiguration } from "vitest/config";

import {
  createViteConfig,
  loadViteConfigWithoutTest,
  type ConfigEnv,
  type Config as ViteConfig,
} from "#tools/vite";
import { createScopeConfig } from "#tools/vitest/operations/createScopeConfig.ts";
import { resolveProjectName } from "#tools/vitest/operations/resolveProjectName.ts";
import type { LoadedConfig } from "#project/config";
import type { optionsSchema } from "#tools/vitest/config/schemas/optionsSchema.ts";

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
export async function createWorkspaceProject(
  config: LoadedConfig,
  testsBuild: boolean,
  env: ConfigEnv,
  options: InferOutput<typeof optionsSchema>,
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
