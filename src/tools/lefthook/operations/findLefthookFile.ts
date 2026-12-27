import { join } from "@auaust/toolkit/array";

import { listLefthookFiles } from "#tools/lefthook/operations/listLefthookFiles.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { File } from "#types";

/**
 * Finds the project's lefthook file, in either of its places.
 *
 * @throws When both hold one, naming the files.
 */
export async function findLefthookFile(
  filesystem: Filesystem,
): Promise<File | undefined> {
  const [file, ...others] = await listLefthookFiles(filesystem);

  if (others.length > 0) {
    throw new Error(
      `Several lefthook files found: ${join([file, ...others], " and ")}. Keep one of them.`,
    );
  }

  return file;
}
