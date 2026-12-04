import { formatSyncResult } from "#project/sync/utils/formatSyncResult.ts";
import type { Reporter } from "#nexus/reports/index.ts";
import type { SyncResults } from "#types/SyncResults.ts";

export function reportSyncResults(results: SyncResults, reporter: Reporter) {
  for (const result of results) {
    reporter.log(formatSyncResult(result));
  }

  if (results.some(({ status }) => status === "outdated")) {
    process.exitCode = 1;
  }
}
