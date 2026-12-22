import { resolveWithin, type Filesystem } from "#foundation/filesystem";
import { formatContent, loadFormatter, type Formatter } from "#project/format";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

async function formatStaged(
  {
    root,
    filesystem,
  }: {
    root: Directory;
    filesystem: Filesystem;
  },
  {
    config,
    formatter,
  }: {
    config: LoadedConfig;
    formatter: Formatter;
  },
) {
  for (const { file } of filesystem.changes()) {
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

/**
 * Stages the changed files of the project's and its repository's filesystems as
 * the selected formatter prints them, and returns those filesystems. `config` is
 * the project's, never a workspace's.
 */
export async function formatChanges(
  config: LoadedConfig,
): Promise<Filesystem[]> {
  const { resolve, context } = config;

  const git = await resolve("git");

  const roots = context.filesystem === git.filesystem
    ? [context]
    : [context, git];

  const formatter = await loadFormatter(config);

  if (formatter !== undefined) {
    await Promise.all(
      roots.map((root) => formatStaged(root, { config, formatter })),
    );
  }

  return roots.map(({ filesystem }) => filesystem);
}
