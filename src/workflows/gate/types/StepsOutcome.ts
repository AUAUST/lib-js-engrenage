import type { GateEntry } from "#workflows/gate/types/GateEntry";
import type { GateGroupTiming } from "#workflows/gate/types/GateGroupTiming";

export interface StepsOutcome {
  readonly failures: GateEntry[];
  readonly warnings: GateEntry[];
  readonly timing: GateGroupTiming;
}
