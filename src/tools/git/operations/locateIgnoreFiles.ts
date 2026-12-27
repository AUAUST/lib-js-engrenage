import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { relativeWithin } from "#foundation/filesystem";
import type { LoadedConfig } from "#project/config";
import type { IgnoreFileEntry } from "#tools/git/ports";
import type { File } from "#types";

/**
 * Each `ignore.files` contribution whose resource is located, with that resource's
 * path relative to the root.
 */
export async function locateIgnoreFiles(
  config: LoadedConfig,
): Promise<readonly { entry: IgnoreFileEntry; file: File }[]> {
  const [root, resources, contributions] = await awaitAll([
    config.context.root,
    config.resolve("resources"),
    config.context.registry.contributions("ignore.files", config),
  ]);

  return map(
    filter(contributions, ({ entry }) => {
      return resources.get(entry.name) !== undefined;
    }),
    ({ entry }) => {
      return {
        entry,
        file: relativeWithin(root, resources.path(entry.name)),
      };
    },
  );
}
