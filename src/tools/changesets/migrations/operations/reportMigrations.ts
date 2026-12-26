import { defaultMigrationsPackage } from "#tools/changesets/migrations/constants";
import { listMigrationNotes } from "#tools/changesets/migrations/operations/listMigrationNotes.ts";
import { readMigrationRecord } from "#tools/changesets/migrations/operations/readMigrationRecord.ts";
import { resolveFormerVersion } from "#tools/changesets/migrations/operations/resolveFormerVersion.ts";
import { resolveInstalledPackage } from "#tools/changesets/migrations/operations/resolveInstalledPackage.ts";
import { renderMigrationNotes } from "#tools/changesets/migrations/utils/renderMigrationNotes.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Renders the migration notes of `name` from `from`, or from the version it was
 * last upgraded from, up to `to`, or its installed version.
 *
 * @throws {Error} No `from` is given or known, the project does not resolve
 * `name`, or the notes cannot be listed.
 */
export async function reportMigrations(
  config: LoadedConfig,
  {
    name = defaultMigrationsPackage,
    from,
    to,
  }: {
    name?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
  },
): Promise<string> {
  const { root } = config.context;

  const installed = await resolveInstalledPackage(root, name);

  if (installed == null) {
    throw new Error(`Install ${name} in ${root} to read its migration notes`);
  }

  const start = (
    from ??
    (await resolveFormerVersion(
      config,
      installed,
      await readMigrationRecord(config),
    ))
  );

  if (start == null) {
    throw new Error(
      `No upgrade of ${name} is recorded: pass --from <version> to read its migration notes`,
    );
  }

  const end = to ?? installed.version;

  return renderMigrationNotes(
    name,
    start,
    end,
    await listMigrationNotes(installed, start, end),
  );
}
