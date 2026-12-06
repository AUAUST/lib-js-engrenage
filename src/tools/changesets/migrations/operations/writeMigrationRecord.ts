import { diamond } from "@auaust/toolkit";
import { sort } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";

import { migrationsResource } from "#tools/changesets/migrations/constants";
import type { LoadedConfig } from "#project/config";
import type { MigrationRecord } from "#tools/changesets/migrations/types";

/**
 * Stages `versions` as the record of the packages sync shows the migration notes
 * of, sorted by package name.
 */
export async function writeMigrationRecord(
  config: LoadedConfig,
  versions: MigrationRecord,
): Promise<void> {
  const resources = await config.resolve("resources");

  const sorted = record(sort(entries(versions), ([a], [b]) => diamond(a, b)));

  await config.context.filesystem.write(
    resources.path(migrationsResource),
    `${JSON.stringify(sorted, undefined, 2)}\n`,
  );
}
