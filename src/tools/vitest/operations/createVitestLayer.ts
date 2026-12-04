import { value } from "@auaust/toolkit";

import { createVitestConfig } from "#tools/vitest/operations/createVitestConfig.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { ConfigEnv, ConfigLayer } from "#tools/vite/index.ts";
import type { Options } from "#tools/vitest/types/Options.ts";
import type { Resolvable } from "#types/Resolvable.ts";

/**
 * Returns a config layer producing engrenage's Vitest config, with `options`
 * resolved on each call.
 */
export function createVitestLayer(
  options?: Resolvable<Options, [LoadedConfig, ConfigEnv]>,
): ConfigLayer {
  return async function vitestLayer(config, env) {
    const resolvedOptions = await value(options, config, env);

    return createVitestConfig(config, env, resolvedOptions);
  };
}
