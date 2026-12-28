import { defineConfig } from "eslint/config";

import { iterable, value } from "@auaust/toolkit";
import { cache } from "@auaust/toolkit/function";

import { createDefiner, type LoadedConfig } from "#project/config";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import { createRepeatedPromise } from "#tools/eslint/utils/createRepeatedPromise.ts";
import { resolveInfoRules } from "#tools/eslint/utils/resolveInfoRules.ts";
import type { Config, ConfigWithExtends, Options } from "#tools/eslint/types";
import type { Resolvable } from "#types";

/**
 * Builds the working directory's ESLint config from engrenage's options,
 * then appends `configs`, each resolved with the loaded config; their `info`
 * rule entries run as warnings. `.at(root)` loads the project holding
 * `root`, a directory or file URL. An await after a file the config read
 * changed rebuilds it.
 */
export const defineEslintConfig = createDefiner(defineEslintConfigAt, {
  current: true,
});

function defineEslintConfigAt(
  load: () => Promise<LoadedConfig>,
  options?: Resolvable<Options, [LoadedConfig]>,
  ...configs: Resolvable<ConfigWithExtends, [LoadedConfig]>[]
): Promise<Config[]> {
  const buildOnce = cache(async (config: LoadedConfig): Promise<Config[]> => {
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
  });

  return createRepeatedPromise(async () => buildOnce(await load()));
}
