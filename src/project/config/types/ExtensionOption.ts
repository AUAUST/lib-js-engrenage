import type { Extension } from "#project/config/types/Extension.ts";
import type { ExtensionChoices } from "#project/config/types/ExtensionChoices.ts";
import type { PackageName } from "#types";

/**
 * What `extensions` lists: an extension, the name of an installed package stating
 * its contributions as data, what to take of each library, or a list of these.
 */
export type ExtensionOption =
  | Extension
  | PackageName
  | ExtensionChoices
  | readonly ExtensionOption[];
