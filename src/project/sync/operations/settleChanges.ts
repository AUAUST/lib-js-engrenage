import { successMessage } from "#constants";
import { collectChanges } from "#project/sync/operations/collectChanges.ts";
import { reportSyncResults } from "#project/sync/operations/reportSyncResults.ts";
import { formatSyncFailure } from "#project/sync/utils/formatSyncFailure.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { SyncFailure } from "#project/sync/types/SyncFailure.ts";

export async function settleChanges(
  config: LoadedConfig,
  {
    check,
    failures = [],
  }: { check: boolean; failures?: readonly SyncFailure[] },
) {
  const results = await collectChanges(config, { check });

  const { reporter } = config.context;

  reportSyncResults(results, reporter);

  for (const failure of failures) {
    reporter.error(formatSyncFailure(failure));
  }

  if (failures.length > 0) {
    process.exitCode = 1;
  } else if (check && results.length === 0) {
    reporter.log(successMessage);
  }
}
