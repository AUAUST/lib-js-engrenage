import type { StatedChoice } from "#nexus/extensions";
import type { Extension } from "#project/config/types/Extension.ts";
import type { PackageName } from "#types";

export interface ListedExtensions {
  /**
   * The extensions and package names the config lists, flattened.
   */
  readonly extensions: readonly (Extension | PackageName)[];
  /**
   * What the config takes of each library it states a choice for.
   */
  readonly choices: ReadonlyMap<string, StatedChoice>;
}
