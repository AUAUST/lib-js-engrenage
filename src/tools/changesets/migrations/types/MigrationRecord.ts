import type { InferOutput } from "valibot";

import type { migrationRecordSchema } from "#tools/changesets/migrations/config/schemas/migrationRecordSchema.ts";

export type MigrationRecord = InferOutput<typeof migrationRecordSchema>;
