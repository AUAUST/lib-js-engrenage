/**
 * Where a listed package states its entries for a slot: as plain data under a
 * key of an export, or as a module the slot's reader loads.
 */
export interface PackageSource {
  /**
   * Subpath of the package, without `./`, whose default export is read.
   */
  readonly path: string;
  /**
   * Key of that export listing the entries; without it, the entry is a
   * `ModuleEntry`, and collecting it loads nothing.
   */
  readonly key?: string;
  /**
   * Boolean keys the export may state of the package itself, beside its entries.
   */
  readonly flags?: readonly string[];
}
