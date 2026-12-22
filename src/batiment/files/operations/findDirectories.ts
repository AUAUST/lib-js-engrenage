import type { ReadableFilesystem } from "#batiment/files/ports";
import type { Directories } from "#types";

/**
 * Those of `directories` that exist, in their order.
 */
export async function findDirectories(
  filesystem: ReadableFilesystem,
  directories: Directories,
): Promise<Directories> {
  const found = await Promise.all(
    directories.map((directory) => filesystem.isDirectory(directory)),
  );

  return directories.filter((_, index) => found[index]);
}
