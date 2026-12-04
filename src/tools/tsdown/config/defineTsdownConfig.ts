import { mergeConfig } from "tsdown";

import { value } from "@auaust/toolkit";

import { createDefiner, type LoadedConfig } from "#project/config/index.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";
import type { Config } from "#tools/tsdown/types/Config.ts";
import type { ConfigContext } from "#tools/tsdown/types/ConfigContext.ts";
import type { ConfigFn } from "#tools/tsdown/types/ConfigFn.ts";
import type { InlineConfig } from "#tools/tsdown/types/InlineConfig.ts";
import type { Options } from "#tools/tsdown/types/Options.ts";
import type { Resolvable } from "#types/Resolvable.ts";

/**
 * Returns a tsdown config function building the config of the working directory's
 * scope, then merging `configs` over it in order, `options` and `configs`
 * resolving with the loaded config and tsdown's inline config and context.
 * `.at(root)` loads the scope holding `root` instead, a directory or file URL
 * like `import.meta.url`.
 */
export const defineTsdownConfig = createDefiner(defineTsdownConfigAt, {
  scoped: true,
});

function defineTsdownConfigAt(
  load: () => Promise<LoadedConfig>,
  options?: Resolvable<Options, [LoadedConfig, InlineConfig, ConfigContext]>,
  ...configs: readonly Resolvable<
    Config,
    [LoadedConfig, InlineConfig, ConfigContext]
  >[]
): ConfigFn {
  return async function tsdownConfig(inlineConfig, context) {
    const config = await load();

    const resolvedOptions = await value(options, config, inlineConfig, context);

    const resolvedConfigs: Config[] = [];

    for (const nativeConfig of configs) {
      const resolvedConfig = await value(
        nativeConfig,
        config,
        inlineConfig,
        context,
      );

      resolvedConfigs.push(resolvedConfig ?? {});
    }

    return mergeConfig(
      await createTsdownConfig(
        config,
        {
          ci: context.ci,
        },
        resolvedOptions,
      ),
      ...resolvedConfigs,
    );
  };
}
