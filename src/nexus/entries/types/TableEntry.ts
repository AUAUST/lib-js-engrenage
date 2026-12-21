import type { ReportText } from "#nexus/entries/types/ReportText.ts";
import type { TableColumn } from "#nexus/entries/types/TableColumn.ts";
import type { TableRow } from "#nexus/entries/types/TableRow.ts";

/**
 * Rows of cells aligned in columns, under their `title`.
 */
export interface TableEntry {
  readonly kind: "table";
  readonly title?: ReportText;
  readonly columns: readonly TableColumn[];
  readonly rows: readonly TableRow[];
}
