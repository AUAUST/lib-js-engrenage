import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { migratedPackages } from "#tools/changesets/migrations/constants";
import { listMigrationNotes } from "#tools/changesets/migrations/operations/listMigrationNotes.ts";
import { readMigrationRecord } from "#tools/changesets/migrations/operations/readMigrationRecord.ts";
import { resolveInstalledPackage } from "#tools/changesets/migrations/operations/resolveInstalledPackage.ts";
import { writeMigrationRecord } from "#tools/changesets/migrations/operations/writeMigrationRecord.ts";
import { renderMigrationNotes } from "#tools/changesets/migrations/utils/renderMigrationNotes.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Prints the migration notes of each package in `migratedPackages` from its
 * recorded version to a different installed one, and records both; a first sync
 * records the installed version alone. Skips a package the project does not
 * install, its own included.
 */
export async function syncMigrationRecord(config: LoadedConfig): Promise<void> {
  const { root, reporter } = config.context;

  const current = await readMigrationRecord(config);

  const updated = { ...current };

  let changed = false;

  for (const name of migratedPackages) {
    const installed = await resolveInstalledPackage(root, name);

    if (
      installed == null ||
      installed.manifest === resolve(root, packageJsonFile)
    ) {
      continue;
    }

    const recorded = current[name]?.installed;

    if (recorded === installed.version) {
      continue;
    }

    changed = true;

    if (recorded == null) {
      updated[name] = { installed: installed.version };

      continue;
    }

    const releases = await listMigrationNotes(installed, recorded);

    if (releases.length > 0) {
      reporter.log(
        renderMigrationNotes(name, recorded, installed.version, releases),
      );
    }

    updated[name] = { installed: installed.version, from: recorded };
  }

  if (changed) {
    await writeMigrationRecord(config, updated);
  }
}
