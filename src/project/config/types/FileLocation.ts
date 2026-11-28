import type { Directory } from "#types/Directory";
import type { File } from "#types/File";
import type { Globs } from "#types/Globs";

/**
 * Where a file resource lives, relative to the scope locating it; a file or
 * directory path must lie within the project root and stays relative to it.
 *
 * @stable
 */
export type FileLocation =
  | { readonly file: File }
  | { readonly directory: Directory }
  | { readonly globs: Globs };
