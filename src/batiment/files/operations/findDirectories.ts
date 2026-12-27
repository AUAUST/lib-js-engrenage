import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { ReadableFilesystem } from "#batiment/files/ports";
import type { Directories } from "#types";

/**
 * Those of `directories` that exist, in their order.
 */
export async function findDirectories(
  filesystem: ReadableFilesystem,
  directories: Directories,
): Promise<Directories> {
  const found = await awaitAll(
    map(directories, (directory) => filesystem.isDirectory(directory)),
  );

  return filter(directories, (_, index) => found[index]);
}
