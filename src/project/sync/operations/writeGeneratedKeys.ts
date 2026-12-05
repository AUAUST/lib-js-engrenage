import { diamond } from "@auaust/toolkit";
import { sort } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";

import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { syncRecordSchema } from "#project/sync/config/schemas/syncRecordSchema.ts";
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

  const content = await filesystem.read(path);

  const current = content === undefined
    ? {}
    : validate(syncRecordSchema, parseJson(content, path), path);

  const kept = entries(current).filter(([name]) => name !== part);

  const parts = sort(
    keys === undefined ? kept : [...kept, [part, sort([...keys], diamond)]],
    ([a], [b]) => diamond(a, b),
  );

  await filesystem.write(
    path,
    `${JSON.stringify(record(parts), undefined, 2)}\n`,
  );
}
