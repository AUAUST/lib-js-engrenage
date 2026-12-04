import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { validateConfig } from "#project/config/operations/validateConfig.ts";
import type { Reporter } from "#nexus/reports/index.ts";
import type { LoadedConfig } from "#project/config/types/LoadedConfig.ts";
import type { Directory } from "#types/Directory.ts";

const validated = new WeakSet<LoadedConfig>();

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

  if (!validated.has(config)) {
    await validateConfig(config);

    validated.add(config);
  }

  return config;
}
