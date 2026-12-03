import type { GateEntry } from "#workflows/gate/types/GateEntry";

export interface GateReport {
  readonly failures: readonly GateEntry[];
  readonly warnings: readonly GateEntry[];
}
