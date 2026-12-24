import type { SyncResult } from "#types";

/**
 * How a settled change is reported: its status, then its file.
 */
export function formatSyncResult({ file, status }: SyncResult): string {
  return `${status}: ${file}`;
}
