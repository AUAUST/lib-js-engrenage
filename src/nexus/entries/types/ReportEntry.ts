import type { CompletionEntry } from "#nexus/entries/types/CompletionEntry.ts";
import type { ReportContent } from "#nexus/entries/types/ReportContent.ts";

/**
 * An entry a printer renders.
 */
export type ReportEntry = ReportContent | CompletionEntry;
