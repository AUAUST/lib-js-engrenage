import {
  migrationsFile,
  migrationsResource,
  migrationsTarget,
} from "#tools/changesets/migrations/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active in every project, changesets or not; owns the committed record of the
 * versions sync showed migration notes between, and prints the migration notes
 * of each upgraded package it records.
 */
export default {
  name: "tools/changesets/migrations",
  owns: {
    files: {
      [migrationsResource]: {
        title: "Migration record",
        generated: true,
        locate(): FileLocation {
          return { file: migrationsFile };
        },
      },
    },
  },
  contributes: {
    "sync.targets": [
      {
        name: migrationsTarget,
        stage: "write",
        async load() {
          const {
            syncMigrationRecord,
          } = await import("#tools/changesets/migrations/setup/syncMigrationRecord.ts");

          return syncMigrationRecord;
        },
      },
    ],
  },
} satisfies Extension;
