/**
 * Where a listed package states its entries for a slot, as plain data.
 */
export interface PackageSource {
  /**
   * Subpath of the package whose default export holds the entries, without `./`.
   */
  readonly path: string;
  /**
   * Key of that export listing the entries.
   */
  readonly key: string;
}
