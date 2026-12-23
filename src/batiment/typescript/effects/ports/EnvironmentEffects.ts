import type { EffectGlobals, EffectRanks } from "#batiment/effects";

/**
 * What an environment provides to its files and removes from them.
 */
export interface EnvironmentEffects {
  /**
   * Ranks of its globals, first source first, checked after the configured ones
   * and before ECMAScript's.
   */
  readonly globals: readonly EffectGlobals[];
  /**
   * Its names for `globalThis`, through which a global is reached too.
   */
  readonly aliases: readonly string[];
  /**
   * Ranks of the imports its build erases, keyed by glob over the specifier's
   * last segment, over every other rank.
   */
  readonly erased: EffectRanks;
}
