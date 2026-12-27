import type { GateCoverage } from "#workflows/gate/types/GateCoverage.ts";
import type { GateReport } from "#workflows/gate/types/GateReport.ts";
import type { GateTimings } from "#workflows/gate/types/GateTimings.ts";

export interface GateRunReport extends GateReport {
  /**
   * Whether the failures refuse any commit, a handover's included: those of the
   * commit itself, such as a local file it holds, rather than of its content.
   */
  readonly binding?: boolean;
  readonly checked: GateCoverage;
  /**
   * The tree the run last read; absent when it ended before its checks or
   * checked the whole project.
   */
  readonly tree?: string;
  readonly timings: GateTimings;
}
