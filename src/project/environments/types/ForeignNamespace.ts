import type { Directories, Globs } from "#types";

/**
 * An active top-level namespace of the `foreign` kind level: another
 * toolchain's project.
 */
export interface ForeignNamespace {
  /**
   * The namespace ID: its name, prefixed by its scope outside the root.
   */
  readonly id: string;
  readonly name: string;
  /**
   * The root-relative directory of the scope placing it, `.` for the root.
   */
  readonly scope: string;
  /**
   * Its directories, from the project root, which its tools run from.
   */
  readonly dirs: Directories;
  /**
   * Globs, from the project root, of its files.
   */
  readonly globs: Globs;
  /**
   * The names of the languages its environment registration selects; empty for
   * a namespace no registration places.
   */
  readonly languages: readonly string[];
  /**
   * The file extensions of each language it selects, by language name, dot
   * included, as the registration's language options set them.
   */
  readonly extensions: Readonly<Record<string, readonly string[]>>;
}
