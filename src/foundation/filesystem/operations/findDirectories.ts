import type { Filesystem } from "#foundation/filesystem/apis/Filesystem";
import type { Directories } from "#types/Directories";

/**
 * Those of `directories` existing on disk or holding a staged file,
 * in their order.
 */
export async function findDirectories(
  filesystem: Filesystem,
  directories: Directories,
): Promise<Directories> {
  const found = await Promise.all(
    directories.map((directory) => filesystem.isDirectory(directory)),
  );

  return directories.filter((_, index) => found[index]);
}
