import type { Reporter } from "#nexus/reports/ports/Reporter.ts";

/**
 * The reporter method a report came through.
 */
export type ReportKind = keyof Reporter;
