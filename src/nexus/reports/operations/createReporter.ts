import {
  completionEntry,
  toReportEntry,
  type Report,
  type ReportData,
  type ReportText,
} from "#nexus/entries";
import type { Printer, Reporter } from "#nexus/reports/ports";

/**
 * Creates a reporter handing each report to `printer` as an entry.
 *
 * @pure
 */
export function createReporter(printer: Printer): Reporter {
  function error(report: Report, data?: ReportData) {
    printer.print(toReportEntry(report, data), "error");
  }

  function warn(report: Report, data?: ReportData) {
    printer.print(toReportEntry(report, data), "warn");
  }

  function info(report: Report, data?: ReportData) {
    printer.print(toReportEntry(report, data), "info");
  }

  function log(report: Report, data?: ReportData) {
    printer.print(toReportEntry(report, data), "log");
  }

  function debug(report: Report, data?: ReportData) {
    printer.print(toReportEntry(report, data), "debug");
  }

  function complete(text: ReportText) {
    printer.print(completionEntry(text), "complete");
  }

  return {
    error,
    warn,
    info,
    log,
    debug,
    complete,
  };
}
