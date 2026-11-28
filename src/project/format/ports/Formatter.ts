import type { LoadedConfig } from "#project/config/index";
import type { File } from "#types/File";

/**
 * Resolves the formatted content, or `undefined` for a file it does not format.
 */
export type Formatter = (
  content: string,
  options: { path: File; config: LoadedConfig },
) => Promise<string | undefined>;
