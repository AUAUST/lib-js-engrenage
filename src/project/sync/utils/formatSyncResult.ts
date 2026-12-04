import type { SyncResult } from "#types/SyncResult.ts";

export function formatSyncResult({ file, status }: SyncResult): string {
  return `${status}: ${file}`;
}
