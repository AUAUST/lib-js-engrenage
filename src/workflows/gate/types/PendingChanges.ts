import type { GateChanges } from "#project/gate";
import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";

/**
 * The changes a run has left to check after an earlier passing one.
 */
export interface PendingChanges extends GateChanges {
  /**
   * The warnings the earlier run reported on the changes it checked.
   */
  readonly warnings: readonly GateEntry[];
}
