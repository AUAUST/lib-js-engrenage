import type { Reporter } from "#nexus/reports/ports/Reporter.ts";

/**
 * A context carrying the reporter its holder reports through.
 */
export interface ReportingContext {
  readonly reporter: Reporter;
}
