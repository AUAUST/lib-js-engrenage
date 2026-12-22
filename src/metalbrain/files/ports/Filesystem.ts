import type { Directory, File, Files, Glob, Globs } from "#types";

/**
 * The reads and writes a host answers about a project's files, relative
 * paths resolving against the project root. A read reflects every earlier
 * write and removal.
 *
 * @throws A method given a path escaping the project root.
 */
export interface Filesystem {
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
   * Files and directories matching `patterns`, as sorted root-relative
   * POSIX paths.
   */
  glob(patterns: Glob | Globs): Promise<Files>;
  /**
   * Files in the directory, recursively, as sorted root-relative POSIX paths;
   * empty when the directory is missing.
   */
  list(directory: Directory): Promise<Files>;
  /**
   * Creates the file or replaces its content, creating missing directories.
   */
  write(file: File, content: string): Promise<void>;
  /**
   * Removes the file; a missing one stays missing.
   */
  remove(file: File): Promise<void>;
}
