import type { GateGroupTiming } from "#workflows/gate/types/GateGroupTiming.ts";
import type { GateReport } from "#workflows/gate/types/GateReport.ts";

/**
 * What a phase of gate steps reported, group by group.
 */
export interface PhaseOutcome {
  /**
   * Each group's failures and warnings, its exclusive steps' included, in the
   * order the phase listed the groups.
   */
  readonly reports: readonly GateReport[];
  /**
   * The timings of the groups the phase ran, in the order they started.
   */
  readonly timings: readonly GateGroupTiming[];
}
