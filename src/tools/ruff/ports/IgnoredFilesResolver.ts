import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

/**
 * Derives from the project the globs of the files a `ruff.ignores` entry's rules
 * are ignored on, as `[lint.per-file-ignores]` takes them: relative to each
 * Python directory, or file names matched in any directory.
 *
 * @experimental
 */
export type IgnoredFilesResolver = (config: LoadedConfig) => Promise<Globs>;
