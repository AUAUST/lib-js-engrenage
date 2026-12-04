import { mergeConfig } from "vite";

import { value } from "@auaust/toolkit";

import { validate } from "#foundation/options/index.ts";
import { optionsSchema } from "#tools/vite/config/schemas/optionsSchema.ts";
import { testOptionSkipped } from "#tools/vite/constants.ts";
import { createViteConfig } from "#tools/vite/operations/createViteConfig.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Config } from "#tools/vite/types/Config.ts";
import type { ConfigEnv } from "#tools/vite/types/ConfigEnv.ts";
import type { ConfigFn } from "#tools/vite/types/ConfigFn.ts";
import type { Options } from "#tools/vite/types/Options.ts";
import type { Resolvable } from "#types/Resolvable.ts";

/**
 * Returns a Vite config function building the config of the project `load`
 * resolves, then merging the `test` option, unless `loadViteConfigWithoutTest`
 * loads it, and `configs` over it in order, each resolved with the loaded config
 * and Vite's config env.
 */
export function createViteConfigFn(
  load: () => Promise<LoadedConfig>,
  options?: Resolvable<Options, [LoadedConfig, ConfigEnv]>,
  ...configs: readonly Resolvable<Config, [LoadedConfig, ConfigEnv]>[]
): ConfigFn {
  return async function viteConfig(env) {
    const config = await load();

    const resolvedOptions = await value(options, config, env);

    const {
      test,
    } = validate(optionsSchema, resolvedOptions ?? {}, "Vite options");

    let merged: Config = await createViteConfig(config, {
      isTesting: process.env.VITEST === "true",
    });

    const testConfig = testOptionSkipped in env
      ? undefined
      : await value(test, config, env);

    merged = mergeConfig(merged, testConfig ?? {});

    for (const nativeConfig of configs) {
      const resolvedNativeConfig = await value(nativeConfig, config, env);

      merged = mergeConfig(merged, resolvedNativeConfig ?? {});
    }

    return merged;
  };
}
