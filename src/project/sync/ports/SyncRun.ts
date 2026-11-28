import type { LoadedConfig } from "#project/config/index";
import type { SyncFlags } from "#project/sync/ports/SyncFlags";

/**
 * Runs a sync target, staging its writes on the config's filesystem.
 *
 * @experimental
 */
export type SyncRun = (
  config: LoadedConfig,
  flags: SyncFlags,
) => void | Promise<void>;
