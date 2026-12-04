import type { ReportText } from "#nexus/reports/types/ReportText.ts";
import type { TableColumn } from "#nexus/reports/types/TableColumn.ts";
import type { TableEntry } from "#nexus/reports/types/TableEntry.ts";
import type { TableRow } from "#nexus/reports/types/TableRow.ts";

/**
 * A table entry, its cells aligned in columns.
 *
 * @pure
 */
export function tableEntry({
  title,
  columns,
  rows,
}: {
  /**
   * The text printed above the table.
   */
  title?: ReportText;
  /**
   * How each column aligns its cells, in order.
   */
  columns: readonly TableColumn[];
  /**
   * The rows, each holding one cell per column.
   */
  rows: readonly TableRow[];
}): TableEntry {
  return {
    kind: "table",
    ...(title !== undefined && { title }),
    columns,
    rows,
  };
}
