import type { MetalbrainPackage } from "#metalbrain/facts/types/MetalbrainPackage.ts";

/**
 * Where instruction fragments come from: the active extensions' names and the
 * package roots shipping fragments, metalbrain's own first.
 */
export interface FragmentSources {
  readonly metalbrain: MetalbrainPackage;
  readonly extensions: ReadonlySet<string>;
  readonly origins: readonly URL[];
}
