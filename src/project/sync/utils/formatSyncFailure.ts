import { describeThrown } from "#foundation/thrown";
import type { SyncFailure } from "#project/sync/types";

export function formatSyncFailure({ target, error }: SyncFailure): string {
  return `failed: ${target}\n${describeThrown(error)}`;
}
