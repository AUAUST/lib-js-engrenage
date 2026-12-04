import type { Verbosity } from "#nexus/reports/types/Verbosity.ts";

/**
 * The least verbose level showing a report.
 */
export type ReportLevel = Exclude<Verbosity, "silent">;
