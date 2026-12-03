import type { Reporter } from "#nexus/reports/index";

/**
 * The program run every invocation of a chain shares: a stable key for values
 * kept for the whole run, and the run-wide settings consumers may change.
 */
export interface Run {
  /**
   * The run's own reporter, outside any invocation of a chain.
   */
  readonly reporter: Reporter;
  /**
   * Sets the run's verbosity to `debug` for the reports that follow, unless a
   * verbosity flag sets it.
   */
  enableDebug(): void;
}
