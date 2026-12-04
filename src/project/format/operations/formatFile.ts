import { readFile, writeFile } from "node:fs/promises";

import { resolve } from "#foundation/filesystem/index.ts";
import { formatContent } from "#project/format/operations/formatContent.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Formatter } from "#project/format/ports/Formatter.ts";
import type { File } from "#types/File.ts";

/**
 * Formats the file at `path`, resolved from the project root, in place with
 * `formatter`, writing it only when its content changes. Rejects when the
 * file cannot be read.
 */
export async function formatFile(
  path: File,
  {
    config,
    formatter,
  }: {
    /**
     * Config whose `format` section the formatter follows, and whose root
     * `path` resolves from.
     */
    config: LoadedConfig;
    /**
     * Formats the content, or leaves the file untouched by resolving `undefined`.
     */
    formatter: Formatter;
  },
): Promise<void> {
  const file = resolve(config.context.root, path);

  const content = await readFile(file, "utf-8");

  const formatted = await formatContent(content, {
    path: file,
    config,
    formatter,
  });

  if (formatted !== content) {
    await writeFile(file, formatted);
  }
}
