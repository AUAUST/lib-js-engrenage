import type { Directory, File, Globs } from "#types";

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
