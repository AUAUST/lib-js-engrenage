import { join, map } from "@auaust/toolkit/array";

import {
  formatChangeLine,
  type ChangelogRelease,
} from "#tools/changesets/changelog";

/**
 * Renders the migration notes of `name` from `from` to `to`: a line naming them,
 * then each release under its `## <version>` heading with its changelog lines.
 */
export function renderMigrationNotes(
  name: string,
  from: string,
  to: string,
  releases: readonly ChangelogRelease[],
): string {
  if (releases.length === 0) {
    return `${name} holds no migration notes from ${from} to ${to}.`;
  }

  return join(
    [
      `Migration notes of ${name} from ${from} to ${to}:`,
      ...map(releases, ({ version, changes }) => {
        return join([`## ${version}`, ...map(changes, formatChangeLine)], "\n");
      }),
    ],
    "\n\n",
  );
}
