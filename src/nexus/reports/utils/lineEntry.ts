import type { LineEntry, ReportData, ReportText } from "#nexus/reports/types";

/**
 * A line reporting `text` about the `source` its data names, followed
 * by its `fix`.
 *
 * @pure
 */
export function lineEntry(
  text: ReportText,
  { source, fix }: ReportData = {},
): LineEntry {
  return {
    kind: "line",
    text,
    ...(source !== undefined && { source }),
    ...(fix !== undefined && { fix }),
  };
}
