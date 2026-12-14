import type { File } from "#types";

/**
 * The source executable a bin command runs.
 */
export interface BinExecutable {
  readonly file: File;
  /**
   * The program's path without extension, which its build output keeps: the
   * directory holding `file` when `file` is the `executable` role file, otherwise
   * `file` without its extension.
   */
  readonly stem: string;
}
