import type { Directory, File, Files, Glob, Globs } from "#types";

/**
 * The reads a host answers about a project's files, relative paths resolving
 * against the project root.
 */
export interface ReadableFilesystem {
  /**
   * The file's content; `undefined` when the file is missing.
   */
  read(file: File): Promise<string | undefined>;
  /**
   * Whether `read` finds content for the file.
   */
  exists(file: File): Promise<boolean>;
  /**
   * Whether the directory exists; `false` for a file.
   */
  isDirectory(directory: Directory): Promise<boolean>;
  /**
   * Files and directories matching `patterns`, as sorted root-relative POSIX
   * paths. `exclude` drops those matching it or lying in a directory matching it.
   */
  glob(patterns: Glob | Globs, options?: { exclude?: Globs }): Promise<Files>;
  /**
   * Whether the directory holds a file, recursively. Files and subdirectories
   * matching `skip` count as absent.
   */
  hasFile(directory: Directory, options?: { skip?: Globs }): Promise<boolean>;
  /**
   * Files in the directory, as sorted root-relative POSIX paths; empty when the
   * directory is missing. Recurses unless `recursive` is `false`. Files and
   * subdirectories matching `skip` are left out.
   */
  list(
    directory: Directory,
    options?: { skip?: Globs; recursive?: boolean },
  ): Promise<Files>;
}
