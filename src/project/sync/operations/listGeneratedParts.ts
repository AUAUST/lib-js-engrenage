import { keys } from "@auaust/toolkit/object";

import { readSyncRecord } from "#project/sync/operations/readSyncRecord.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The parts the sync record holds keys for, so a target can drop those of files
 * it no longer produces.
 */
export async function listGeneratedParts(
  config: LoadedConfig,
): Promise<readonly string[]> {
  return keys(await readSyncRecord(config));
}
