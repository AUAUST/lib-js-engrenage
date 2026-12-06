import { readSyncRecord } from "#project/sync/operations/readSyncRecord.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The keys the target producing `part` generated at the last sync; `undefined`
 * before the record holds the part.
 */
export async function readGeneratedKeys(
  config: LoadedConfig,
  part: string,
): Promise<readonly string[] | undefined> {
  const record = await readSyncRecord(config);

  return record[part];
}
