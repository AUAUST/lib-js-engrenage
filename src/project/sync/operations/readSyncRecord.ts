import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { syncRecordSchema } from "#project/sync/config/schemas/syncRecordSchema.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The keys each part's target generated at the last sync, by part; empty before
 * the first sync records any.
 */
export async function readSyncRecord(
  config: LoadedConfig,
): Promise<Readonly<Record<string, readonly string[]>>> {
  const resources = await config.resolve("resources");

  const path = resources.path("state.sync");

  const content = await config.context.filesystem.read(path);

  return content === undefined
    ? {}
    : validate(syncRecordSchema, parseJson(content, path), path);
}
