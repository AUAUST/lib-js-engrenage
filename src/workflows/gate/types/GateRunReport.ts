import type { GateCoverage } from "#workflows/gate/types/GateCoverage.ts";
import type { GateReport } from "#workflows/gate/types/GateReport.ts";
import type { GateTimings } from "#workflows/gate/types/GateTimings.ts";

export interface GateRunReport extends GateReport {
  readonly checked: GateCoverage;
  readonly timings: GateTimings;
}
