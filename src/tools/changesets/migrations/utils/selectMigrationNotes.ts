import type { ChangelogRelease } from "#tools/changesets/changelog";

/**
 * The releases holding a breaking change or one with a migration note, in the
 * given order, each keeping only those changes.
 */
export function selectMigrationNotes(
  releases: readonly ChangelogRelease[],
): readonly ChangelogRelease[] {
  return releases.flatMap(({ version, changes }) => {
    const kept = changes.filter(({ breaking, migration }) => {
      return breaking || migration != null;
    });

    return kept.length === 0 ? [] : { version, changes: kept };
  });
}
