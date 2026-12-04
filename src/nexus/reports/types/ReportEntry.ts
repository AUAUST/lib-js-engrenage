import type { CompletionEntry } from "#nexus/reports/types/CompletionEntry.ts";
import type { ReportContent } from "#nexus/reports/types/ReportContent.ts";

/**
 * An entry a printer renders.
 */
export type ReportEntry = ReportContent | CompletionEntry;
