import { resolveWithin, type Filesystem } from "#foundation/filesystem";
import { formatContent, loadFormatter } from "#project/format";
import type { LoadedConfig } from "#project/config";
import type { Directory, Files } from "#types";

/**
 * Stages `files` of `filesystem`, the project's by default, as the selected
 * formatter prints them.
 */
export async function formatFiles(
  config: LoadedConfig,
  files: Files,
  {
    root,
    filesystem,
  }: { root: Directory; filesystem: Filesystem } = config.context,
): Promise<void> {
  const formatter = await loadFormatter(config);

  if (formatter === undefined) {
    return;
  }

  for (const file of files) {
    const content = await filesystem.read(file);

    if (content === undefined) {
      continue;
    }

    // @debt the git filesystem may sit above the project root, yet its files are formatted with the project's formatter and its ignore file
    const formatted = await formatContent(content, {
      path: resolveWithin(root, file),
      config,
      formatter,
    });

    await filesystem.write(file, formatted);
  }
}
