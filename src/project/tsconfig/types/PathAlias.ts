import type { File } from "#types/File.ts";

/**
 * A package specifier resolved to one file.
 */
export interface PathAlias {
  /**
   * Entry it builds to: `index` for the package itself, `<subpath>/index`
   * for a directory entry.
   */
  name: string;
  /**
   * Relative to the project root.
   */
  path: File;
}
