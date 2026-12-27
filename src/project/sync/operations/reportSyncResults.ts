import { some } from "@auaust/toolkit/array";
import type { Reporter } from "@auaust/extendo/reports";

import { formatSyncResult } from "#foundation/filesystem";
import type { SyncResults } from "#types";

export function reportSyncResults(results: SyncResults, reporter: Reporter) {
  for (const result of results) {
    reporter.log(formatSyncResult(result));
  }

  if (some(results, ({ status }) => status === "outdated")) {
    process.exitCode = 1;
  }
}
