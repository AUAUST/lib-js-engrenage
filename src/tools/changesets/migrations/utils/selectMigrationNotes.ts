import gt from "semver/functions/gt.js";
import lte from "semver/functions/lte.js";
import valid from "semver/functions/valid.js";

import type { ChangelogRelease } from "#tools/changesets/changelog";

/**
 * The releases after `from` up to `to`, in the given order, keeping only breaking
 * changes and those with a migration note, and releases holding one.
 */
export function selectMigrationNotes(
  releases: readonly ChangelogRelease[],
  from: string,
  to: string,
): readonly ChangelogRelease[] {
  return releases.flatMap(({ version, changes }) => {
    if (valid(version) === null || !gt(version, from) || !lte(version, to)) {
      return [];
    }

    const kept = changes.filter(({ breaking, migration }) => {
      return breaking || migration != null;
    });

    return kept.length === 0 ? [] : { version, changes: kept };
  });
}
