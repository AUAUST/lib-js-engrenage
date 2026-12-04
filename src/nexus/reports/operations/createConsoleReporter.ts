import { createReporter } from "#nexus/reports/operations/createReporter.ts";
import { densePrinter } from "#nexus/reports/operations/densePrinter.ts";
import { filterReports } from "#nexus/reports/operations/filterReports.ts";
import type { Reporter } from "#nexus/reports/ports/Reporter.ts";
import type { Verbosity } from "#nexus/reports/types/Verbosity.ts";

/**
 * Creates a reporter printing through `densePrinter` the reports
 * `verbosity` shows.
 *
 * @pure
 */
export function createConsoleReporter({
  verbosity = () => "default",
}: { verbosity?(): Verbosity } = {}): Reporter {
  return createReporter(filterReports(densePrinter, verbosity));
}
