import type { LoadedConfig } from "#project/config/index.ts";
import type { Formatter } from "#project/format/ports/Formatter.ts";
import type { File } from "#types/File.ts";

// @debt callers pass the formatter although `format.formatter` selects one from the config
/**
 * `content` formatted by `formatter` for the file at `path`, or unchanged when
 * the formatter does not format that file.
 */
export async function formatContent(
  content: string,
  {
    path,
    config,
    formatter,
  }: {
    /**
     * File whose formatting rules apply to `content`; it need not exist.
     */
    path: File;
    /**
     * Config whose `format` section the formatter follows.
     */
    config: LoadedConfig;
    /**
     * Formats the content, or leaves it unchanged by resolving `undefined`.
     */
    formatter: Formatter;
  },
): Promise<string> {
  return (await formatter(content, { path, config })) ?? content;
}
