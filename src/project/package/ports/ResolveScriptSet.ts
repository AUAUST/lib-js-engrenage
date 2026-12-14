import type { LoadedConfig } from "#project/config";
import type { SetScript } from "#project/package/ports/SetScript.ts";

/**
 * Resolves the scripts of a script set from the config.
 *
 * @experimental
 */
export type ResolveScriptSet = (
  config: LoadedConfig,
) => Promise<readonly SetScript[]>;
