import { listSkipGlobs, type ReadableFilesystem } from "#batiment/files";
import type { Globs } from "#types";

/**
 * Creates a view of `filesystem` whose listings and globs leave out what `ignored`
 * matches; its other reads are unchanged.
 */
export function createUnignoredFilesystem(
  filesystem: ReadableFilesystem,
  ignored: Globs,
): ReadableFilesystem {
  const skip = listSkipGlobs(ignored);

  return {
    read: (file) => filesystem.read(file),
    exists: (file) => filesystem.exists(file),
    isDirectory: (directory) => filesystem.isDirectory(directory),
    glob(patterns, options) {
      return filesystem.glob(patterns, {
        exclude: [...skip, ...(options?.exclude ?? [])],
      });
    },
    hasFile(directory, options) {
      return filesystem.hasFile(directory, {
        skip: [...skip, ...(options?.skip ?? [])],
      });
    },
    list(directory, options) {
      return filesystem.list(directory, {
        ...options,
        skip: [...skip, ...(options?.skip ?? [])],
      });
    },
  };
}
