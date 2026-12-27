import { diamond } from "@auaust/toolkit";
import { filter, sort, toSorted } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";

import { readSyncRecord } from "#project/sync/operations/readSyncRecord.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Records `keys` as those the target producing `part` generated, keeping the
 * other parts; `undefined` drops `part` from the record.
 */
export async function writeGeneratedKeys(
  config: LoadedConfig,
  part: string,
  keys: readonly string[] | undefined,
): Promise<void> {
  const filesystem = config.context.filesystem;

  const resources = await config.resolve("resources");

  const path = resources.path("state.sync");

  const current = await readSyncRecord(config);

  const kept = filter(entries(current), ([name]) => name !== part);

  const parts = sort(
    keys === undefined ? kept : [...kept, [part, toSorted(keys, diamond)]],
    ([a], [b]) => diamond(a, b),
  );

  await filesystem.write(
    path,
    `${JSON.stringify(record(parts), undefined, 2)}\n`,
  );
}
