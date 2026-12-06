import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { migrationRecordSchema } from "#tools/changesets/migrations/config/schemas/migrationRecordSchema.ts";
import { migrationsResource } from "#tools/changesets/migrations/constants";
import type { LoadedConfig } from "#project/config";
import type { MigrationRecord } from "#tools/changesets/migrations/types";

/**
 * The versions recorded for each package sync showed the migration notes of;
 * empty without a record.
 */
export async function readMigrationRecord(
  config: LoadedConfig,
): Promise<MigrationRecord> {
  const resources = await config.resolve("resources");

  const path = resources.path(migrationsResource);

  const content = await config.context.filesystem.read(path);

  return content == null
    ? {}
    : validate(migrationRecordSchema, parseJson(content, path), path);
}
