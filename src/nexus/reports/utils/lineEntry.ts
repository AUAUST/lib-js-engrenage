import type { LineEntry } from "#nexus/reports/types/LineEntry.ts";
import type { ReportData } from "#nexus/reports/types/ReportData.ts";
import type { ReportText } from "#nexus/reports/types/ReportText.ts";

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
