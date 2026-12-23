import type { File, Globs } from "#types";

/**
 * The instruction files a harness loads for one reader by itself.
 */
export interface ReaderFiles {
  /**
   * Files loaded at start.
   */
  readonly start: readonly File[];
  /**
   * Rule files loaded on working with a file their globs match.
   */
  readonly paths: readonly { readonly file: File; readonly globs: Globs }[];
  /**
   * Files of the skills the reader may run.
   */
  readonly skills: readonly { readonly name: string; readonly file: File }[];
}
