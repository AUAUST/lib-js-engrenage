import type { ReportText } from "#nexus/reports/types/ReportText";

/**
 * A field value of several items, one per line.
 */
export interface FieldItems {
  readonly items: readonly ReportText[];
}
