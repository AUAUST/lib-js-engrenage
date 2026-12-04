import type { FragmentSources } from "#metalbrain/facts/types/FragmentSources.ts";
import type { WordCaps } from "#metalbrain/facts/types/WordCaps.ts";

/**
 * The manifest instructions render from: the config values agents need and the
 * sources of instruction fragments.
 */
export interface MetalbrainFacts {
  /**
   * Word cap of each kind of agent-written text.
   */
  readonly wordCaps: WordCaps;
  /**
   * Characters of a shell command's output past which agents are asked
   * to bound it.
   */
  readonly outputLimit: number;
  readonly fragments: FragmentSources;
}
