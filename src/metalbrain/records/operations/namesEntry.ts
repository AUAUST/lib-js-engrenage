import type { Filesystem } from "#foundation/filesystem";

/**
 * Whether `path` names an existing file or directory; one the filesystem
 * refuses to read names none.
 */
export async function namesEntry(
  filesystem: Filesystem,
  path: string,
): Promise<boolean> {
  try {
    return (
      (await filesystem.isDirectory(path)) || (await filesystem.exists(path))
    );
  } catch {
    return false;
  }
}
