import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";

/**
 * The failures a staged gate left for the commit's message to decide on.
 */
export interface DeferredFailures {
  /**
   * The staged tree the failures were found in.
   */
  readonly tree: string;
  readonly failures: readonly GateEntry[];
}
