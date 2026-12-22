import type { ReportEntry, Reporter, ReportKind } from "#nexus/reports";
import type { ScenarioPrinters } from "#nexus/scenarios/types/ScenarioPrinters.ts";

/**
 * An output opened for one scenario, for the run's whole duration.
 */
export interface OpenOutput {
  readonly reporter: Reporter;
  /**
   * Prints `entry` as a report of `kind`, whatever the verbosity.
   */
  print(entry: ReportEntry, kind: ReportKind): void;
  /**
   * A chained invocation's reporter, on this printer unless `printers`
   * binds the scenario.
   */
  fork(request: {
    printers?: ScenarioPrinters | undefined;
    readStart(): number;
  }): Promise<Reporter>;
  /**
   * Ends every printer opened, once the run prints no more.
   */
  finish(): void;
}
