import type { OptionSource } from "#batiment/report/index.ts";
import type { Directories } from "#types/Directories.ts";
import type { Globs } from "#types/Globs.ts";

export interface NamespacePlacement {
  readonly name: string;
  /**
   * Describes the files of the top-level namespace the placement covers as an
   * import category in the project map.
   */
  readonly title: string;
  /**
   * The namespace kind the config names for that namespace, with the option
   * it comes from.
   */
  readonly kind: { readonly value: string; readonly config: OptionSource };
  /**
   * The directories of the namespace, relative to its scope.
   */
  readonly dirs: Directories;
  /**
   * Globs, matched at its scope's root, of the namespace's root files.
   */
  readonly files: Globs;
}
