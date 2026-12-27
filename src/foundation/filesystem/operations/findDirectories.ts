import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { Filesystem } from "#foundation/filesystem/apis";
import type { Directories } from "#types";

/**
 * Those of `directories` existing on disk or holding a staged file,
 * in their order.
 */
export async function findDirectories(
  filesystem: Filesystem,
  directories: Directories,
): Promise<Directories> {
  const found = await awaitAll(
    map(directories, (directory) => filesystem.isDirectory(directory)),
  );

  return filter(directories, (_, index) => found[index]);
}
