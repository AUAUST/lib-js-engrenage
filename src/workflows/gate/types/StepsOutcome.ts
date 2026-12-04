import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";
import type { GateGroupTiming } from "#workflows/gate/types/GateGroupTiming.ts";

export interface StepsOutcome {
  readonly failures: GateEntry[];
  readonly warnings: GateEntry[];
  readonly timing: GateGroupTiming;
}
