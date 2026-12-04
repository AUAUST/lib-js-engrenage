import type { ReportSpan } from "#nexus/reports/types/ReportSpan.ts";

/**
 * Reported text: plain, or the spans it joins.
 */
export type ReportText = string | readonly ReportSpan[];
