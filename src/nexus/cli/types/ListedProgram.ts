import type { File } from "#types";

/**
 * A program a directory holds, found without loading it: a subdirectory named
 * after it holding its entry or executable file.
 */
export interface ListedProgram {
  readonly name: string;
  readonly file: File;
  /**
   * Which file it holds: `entry`, a module default-exporting a program that
   * mounts into the run, or `executable`, a module that runs in a Node
   * process of its own.
   */
  readonly kind: "entry" | "executable";
}
