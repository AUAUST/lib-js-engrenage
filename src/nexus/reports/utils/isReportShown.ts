import { verbosityLevels } from "#nexus/reports/constants.ts";
import type { ReportLevel, Verbosity } from "#nexus/reports/types";

/** @pure */
export function isReportShown(level: ReportLevel, verbosity: Verbosity) {
  return verbosityLevels.indexOf(level) <= verbosityLevels.indexOf(verbosity);
}
