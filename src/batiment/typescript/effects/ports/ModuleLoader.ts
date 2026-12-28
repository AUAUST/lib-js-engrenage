import type { File } from "#types";

/**
 * Lists what a call loads while the module holding it evaluates, as the relative
 * specifiers a static import from `importer`, an absolute path, would state;
 * none when it loads later. `values` are the call's arguments, `undefined` where
 * the code does not state one literally.
 */
export type ModuleLoader = (
  values: readonly unknown[],
  importer: File,
) => readonly string[];
