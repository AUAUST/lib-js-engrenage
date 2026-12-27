import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { Filesystem } from "#foundation/filesystem";
import type { FileSync } from "#project/sync/types";

/**
 * Stages each update's new content, all at once; a missing file stays missing.
 */
export async function syncFiles(
  {
    filesystem,
    path,
  }: {
    /**
     * Reads the files and stages their new content.
     */
    filesystem: Filesystem;
    /**
     * Turns a file into the absolute path its update receives.
     */
    path(...paths: string[]): string;
  },
  files: readonly FileSync[],
) {
  await awaitAll(
    map(files, async ({ file, update }) => {
      const current = await filesystem.read(file);

      if (current !== undefined) {
        await filesystem.write(file, await update(current, path(file)));
      }
    }),
  );
}
