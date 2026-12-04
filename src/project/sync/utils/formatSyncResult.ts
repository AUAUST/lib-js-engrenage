import type { SyncResult } from "#types";

export function formatSyncResult({ file, status }: SyncResult): string {
  return `${status}: ${file}`;
}
