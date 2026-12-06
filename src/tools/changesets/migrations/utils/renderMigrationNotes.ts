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

  return [
    `Migration notes of ${name} from ${from} to ${to}:`,
    ...releases.map(({ version, changes }) => {
      return [`## ${version}`, ...changes.map(formatChangeLine)].join("\n");
    }),
  ].join("\n\n");
}
