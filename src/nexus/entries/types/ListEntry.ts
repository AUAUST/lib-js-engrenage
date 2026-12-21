import type { ReportText } from "#nexus/entries/types/ReportText.ts";

/**
 * Items reported one after another.
 */
export interface ListEntry {
  readonly kind: "list";
  readonly items: readonly ReportText[];
}
