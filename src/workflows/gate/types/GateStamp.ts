import type { ChangeMode } from "#tools/git/index.ts";
import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";
import type { TreeIdentity } from "#workflows/gate/types/TreeIdentity.ts";

/**
 * A passing run of the agents' gate, which a later run on the same tree reuses.
 */
export interface GateStamp {
  readonly mode: ChangeMode;
  readonly identity: TreeIdentity;
  /**
   * The warnings the run reported, which a run reusing it reports again.
   */
  readonly warnings: readonly GateEntry[];
}
