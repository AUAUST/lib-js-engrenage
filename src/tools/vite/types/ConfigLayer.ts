import type { AsyncFn } from "@auaust/toolkit/types";

import type { LoadedConfig } from "#project/config/index.ts";
import type { Config } from "#tools/vite/types/Config.ts";
import type { ConfigEnv } from "#tools/vite/types/ConfigEnv.ts";

/**
 * Produces a Vite config to merge over engrenage's from the loaded config
 * and Vite's config env.
 */
export type ConfigLayer = AsyncFn<Config, [LoadedConfig, ConfigEnv]>;
