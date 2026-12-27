import { map, toArray } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { formatFiles } from "#project/sync/operations/formatFiles.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { LoadedConfig } from "#project/config";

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

  await awaitAll(
    map(roots, (root) => {
      const files = map(toArray(root.filesystem.changes()), ({ file }) => file);

      return formatFiles(config, files, root);
    }),
  );

  return map(roots, ({ filesystem }) => filesystem);
}
