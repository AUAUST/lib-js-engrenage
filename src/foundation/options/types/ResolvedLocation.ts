import type { File } from "#types/File.ts";

/**
 * A file option's value, with whether the user configured the file or its
 * default applies.
 */
export interface ResolvedLocation {
  readonly file: File;
  readonly configured: boolean;
}
