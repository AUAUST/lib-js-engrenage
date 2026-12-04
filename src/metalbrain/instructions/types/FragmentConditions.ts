import type { File } from "#types/File.ts";

/**
 * What the conditional blocks of a fragment test: `@extension` blocks the names
 * of the active extensions, `@file` blocks whether a project file exists.
 */
export interface FragmentConditions {
  extensions: ReadonlySet<string>;
  exists(file: File): Promise<boolean>;
}
