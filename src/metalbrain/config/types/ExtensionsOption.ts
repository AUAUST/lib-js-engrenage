import type { PackageChoices } from "#metalbrain/config/types/PackageChoices.ts";
import type { PackageName } from "#types";

/**
 * What `extensions` holds: the names of installed packages stating their
 * instructions, what to take of each, or a list of both.
 */
export type ExtensionsOption =
  | PackageChoices
  | readonly (PackageName | PackageChoices)[];
