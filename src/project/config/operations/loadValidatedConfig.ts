import { cache } from "@auaust/toolkit/function";
import type { Reporter } from "@auaust/extendo/reports";

import { validateConfig } from "#project/config/operations/validateConfig.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import type { LoadedConfig } from "#project/config/types";
import type { Directory } from "#types";

const validateOnce = cache(validateConfig);

/**
 * Loads the config as `loadConfig` does, then validates every key the configured
 * extensions own, once per loaded config; rejects when a section is invalid.
 *
 * @stable
 */
export async function loadValidatedConfig(
  cwd?: Directory | URL,
  options?: {
    /**
     * Whether to look upwards from `cwd` for the project root, as
     * `loadConfig` does.
     */
    searchParents?: boolean;
    /**
     * Where the config reports, defaulting as in `loadConfig`.
     */
    reporter?: Reporter;
  },
): Promise<LoadedConfig> {
  const config = await loadConfig(cwd, options);

  await validateOnce(config);

  return config;
}
