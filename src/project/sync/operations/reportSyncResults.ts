import type { Reporter } from "@auaust/extendo/reports";

import { formatSyncResult } from "#project/sync/utils/formatSyncResult.ts";
import type { SyncResults } from "#types";

export function reportSyncResults(results: SyncResults, reporter: Reporter) {
  for (const result of results) {
    reporter.log(formatSyncResult(result));
  }

  if (results.some(({ status }) => status === "outdated")) {
    process.exitCode = 1;
  }
}
