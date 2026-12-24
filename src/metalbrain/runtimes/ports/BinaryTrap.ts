import type { BinaryTrapFinder } from "#metalbrain/runtimes/ports/BinaryTrapFinder.ts";

/**
 * A shell trap of the host's own in the binaries commands run through pnpm.
 */
export interface BinaryTrap {
  /**
   * The program names or whole arguments calling for the trap: a command holding
   * none of them is never checked for it.
   */
  readonly words: readonly string[];
  /**
   * Loads the trap's finder, once a command holds a trap's word.
   */
  load(): Promise<BinaryTrapFinder>;
}
