import { defineConfig } from "eslint/config";

import { iterable, value } from "@auaust/toolkit";

import { createDefiner, type LoadedConfig } from "#project/config/index.ts";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import { resolveInfoRules } from "#tools/eslint/utils/resolveInfoRules.ts";
import type { Config } from "#tools/eslint/types/Config.ts";
import type { ConfigWithExtends } from "#tools/eslint/types/ConfigWithExtends.ts";
import type { Options } from "#tools/eslint/types/Options.ts";
import type { Resolvable } from "#types/Resolvable.ts";

/**
 * Builds the ESLint config of the working directory's project from engrenage's
 * options, then appends `configs`, each resolved with the loaded config; their
 * `info` rule entries run as warnings, listed as info rules. `.at(root)` loads the
 * project holding `root` instead, a directory or file URL like `import.meta.url`.
 */
export const defineEslintConfig = createDefiner(defineEslintConfigAt);

async function defineEslintConfigAt(
  load: () => Promise<LoadedConfig>,
  options?: Resolvable<Options, [LoadedConfig]>,
  ...configs: Resolvable<ConfigWithExtends, [LoadedConfig]>[]
): Promise<Config[]> {
  const config = await load();

  const resolvedOptions = await value(options, config);

  const resolvedConfigs: ConfigWithExtends[] = [];

  for (const nativeConfig of configs) {
    const resolvedConfig = await value(nativeConfig, config);

    resolvedConfigs.push(resolvedConfig ?? []);
  }

  return defineConfig(
    await createEslintConfig(config, resolvedOptions),
    ...iterable.map(resolvedConfigs, resolveInfoRules),
  );
}
