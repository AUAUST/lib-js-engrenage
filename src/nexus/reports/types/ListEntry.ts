import type { ReportText } from "#nexus/reports/types/ReportText.ts";

/**
 * Items reported one after another.
 */
export interface ListEntry {
  readonly kind: "list";
  readonly items: readonly ReportText[];
}
