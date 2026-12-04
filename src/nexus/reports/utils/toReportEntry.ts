import { isString } from "@auaust/toolkit";

import { lineEntry } from "#nexus/reports/utils/lineEntry.ts";
import type { Report, ReportContent, ReportData } from "#nexus/reports/types";

/**
 * The entry `report` states: itself, or a line of its text that `data` details.
 *
 * @pure
 */
export function toReportEntry(
  report: Report,
  data?: ReportData,
): ReportContent {
  return isString(report) || !("kind" in report)
    ? lineEntry(report, data)
    : report;
}
