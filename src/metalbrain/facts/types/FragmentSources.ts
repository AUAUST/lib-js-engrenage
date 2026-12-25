import type { MetalbrainPackage } from "#metalbrain/facts/types/MetalbrainPackage.ts";

/**
 * Where instruction fragments come from: the active extensions' names and the
 * roots of the packages shipping only their own, metalbrain's first.
 */
export interface FragmentSources {
  readonly metalbrain: MetalbrainPackage;
  readonly extensions: ReadonlySet<string>;
  readonly origins: readonly URL[];
  /**
   * The package roots which may ship texts nothing registers.
   */
  readonly unchecked: ReadonlySet<URL["href"]>;
}
