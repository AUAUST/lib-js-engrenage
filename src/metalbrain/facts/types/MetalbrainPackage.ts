import type { ContributingPackage } from "#metalbrain/facts/types/ContributingPackage.ts";
import type { PackageName } from "#types";

/**
 * The package shipping metalbrain's own instructions, as its host names it.
 */
export interface MetalbrainPackage extends ContributingPackage {
  readonly name: PackageName;
}
