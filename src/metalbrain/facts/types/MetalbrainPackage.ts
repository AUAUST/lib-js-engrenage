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
  /**
   * Whether the package also ships texts nothing registers in this project, as
   * another tool's; without it, one is an error.
   */
  readonly shipsOthers?: boolean;
}
