import type { PackageName } from "#types";

/**
 * The package shipping metalbrain's own instructions, as its host names it.
 */
export interface MetalbrainPackage {
  readonly name: PackageName;
  /**
   * Root of the package, slash-terminated.
   */
  readonly root: URL;
}
