import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { FileSync } from "#types/FileSync.ts";

/**
 * Stages each update's new content, all at once; a missing file stays missing.
 */
export async function syncFiles(
  {
    filesystem,
    resolve,
  }: {
    /**
     * Reads the files and stages their new content.
     */
    filesystem: Filesystem;
    /**
     * Turns a file into the absolute path its update receives.
     */
    resolve(...paths: string[]): string;
  },
  files: readonly FileSync[],
) {
  await Promise.all(
    files.map(async ({ file, update }) => {
      const current = await filesystem.read(file);

      if (current !== undefined) {
        await filesystem.write(file, await update(current, resolve(file)));
      }
    }),
  );
}
