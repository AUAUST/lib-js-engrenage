import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { migratedPackages } from "#tools/changesets/migrations/constants";
import { listMigrationNotes } from "#tools/changesets/migrations/operations/listMigrationNotes.ts";
import { readCommittedVersion } from "#tools/changesets/migrations/operations/readCommittedVersion.ts";
import { readMigrationRecord } from "#tools/changesets/migrations/operations/readMigrationRecord.ts";
import { resolveInstalledPackage } from "#tools/changesets/migrations/operations/resolveInstalledPackage.ts";
import { writeMigrationRecord } from "#tools/changesets/migrations/operations/writeMigrationRecord.ts";
import { renderMigrationNotes } from "#tools/changesets/migrations/utils/renderMigrationNotes.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Prints the migration notes of each package in `migratedPackages` from its
 * recorded version, else the one `HEAD` locks, to a different installed one,
 * and records both; without either, records the installed version alone. Skips
 * a package the project does not install, its own included.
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

    const former = recorded ?? (await readCommittedVersion(config, name));

    if (former == null || former === installed.version) {
      updated[name] = { installed: installed.version };

      continue;
    }

    // @debt `sync --check` runs this target too, printing the notes without recording the upgrade, so the sync that records it prints them again
    const releases = await listMigrationNotes(installed, former);

    if (releases.length > 0) {
      reporter.log(
        renderMigrationNotes(name, former, installed.version, releases),
      );
    }

    updated[name] = { installed: installed.version, from: former };
  }

  if (changed) {
    await writeMigrationRecord(config, updated);
  }
}
