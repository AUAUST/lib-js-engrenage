import type { PackageName } from "#types";

/**
 * A package declaring slots of engrenage's, not installed in the project.
 */
export interface MissingSlotPackage {
  readonly name: PackageName;
  /**
   * What listed packages state that only it can read, as a plural noun.
   */
  readonly reads: string;
}
