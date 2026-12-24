import type { FragmentSources } from "#metalbrain/facts/types/FragmentSources.ts";
import type { WordCaps } from "#metalbrain/facts/types/WordCaps.ts";
import type { Globs } from "#types";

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
  /**
   * The globs of the project's code, `undefined` when nothing states them.
   */
  readonly codeFiles: Globs | undefined;
  /**
   * The GitHub owners whose repositories agents may write to; empty when neither
   * the project nor its repository names one.
   */
  readonly owners: readonly string[];
  readonly fragments: FragmentSources;
}
