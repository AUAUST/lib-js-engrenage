import { verbosityLevels } from "#nexus/reports/constants.ts";
import type { ReportLevel } from "#nexus/reports/types/ReportLevel.ts";
import type { Verbosity } from "#nexus/reports/types/Verbosity.ts";

/** @pure */
export function isReportShown(level: ReportLevel, verbosity: Verbosity) {
  return verbosityLevels.indexOf(level) <= verbosityLevels.indexOf(verbosity);
}
