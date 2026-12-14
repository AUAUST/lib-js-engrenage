import type { LoadedConfig } from "#project/config";

/**
 * Resolves a script's command from the config; `undefined` adds nothing
 * to the script.
 *
 * @experimental
 */
export type ResolveCommand = (
  config: LoadedConfig,
) => Promise<string | undefined>;
