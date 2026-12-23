import type { Extension } from "#project/config/types/Extension.ts";
import type { PackageName } from "#types";

/**
 * What `extensions` lists: an extension, the name of an installed package stating
 * its contributions as data, or a list of either.
 */
export type ExtensionOption =
  | Extension
  | PackageName
  | readonly ExtensionOption[];
