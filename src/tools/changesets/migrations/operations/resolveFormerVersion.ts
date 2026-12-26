import { readCommittedVersion } from "#tools/changesets/migrations/operations/readCommittedVersion.ts";
import type { LoadedConfig } from "#project/config";
import type {
  InstalledPackage,
  MigrationRecord,
} from "#tools/changesets/migrations/types";

/**
 * The version `installed` was last upgraded from: the one `record` holds as
 * installed while sync has not recorded the upgrade, afterwards the one it was
 * recorded from; without a record, the one `HEAD` locks. `undefined` when no
 * other version than the installed one is known.
 */
export async function resolveFormerVersion(
  config: LoadedConfig,
  { name, version }: InstalledPackage,
  record: MigrationRecord,
): Promise<string | undefined> {
  const recorded = record[name];

  if (recorded?.installed === version) {
    return recorded.from;
  }

  const former = (
    recorded?.installed ?? (await readCommittedVersion(config, name))
  );

  return former === version ? undefined : former;
}
