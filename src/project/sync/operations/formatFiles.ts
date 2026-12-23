import { formatContent, loadFormatter } from "#project/format";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * Stages `files` of the project's filesystem as the selected formatter prints
 * them, for those written before the formatter was installed.
 */
export async function formatFiles(
  config: LoadedConfig,
  files: Files,
): Promise<void> {
  const { filesystem, path: resolve } = config.context;

  const formatter = await loadFormatter(config);

  if (formatter === undefined) {
    return;
  }

  for (const file of files) {
    const content = await filesystem.read(file);

    if (content !== undefined) {
      await filesystem.write(
        file,
        await formatContent(content, {
          path: resolve(file),
          config,
          formatter,
        }),
      );
    }
  }
}
