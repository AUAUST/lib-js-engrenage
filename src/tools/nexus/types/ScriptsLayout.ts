import type { Directories, File } from "#types";

/**
 * Where the project's scripts programs live: the shape `listPrograms` and
 * `directorySource` take.
 */
export interface ScriptsLayout {
  /**
   * The scripts environment's directories, absolute.
   */
  readonly directories: Directories;
  /**
   * The `program` role's file name.
   */
  readonly entry: File;
  /**
   * The `executable` role's file name, when the scripts roles declare one.
   */
  readonly executable: File | undefined;
}
