import { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import { parseChangeLines } from "#tools/changesets/changelog/utils/parseChangeLines.ts";
import type { ChangeLine } from "#tools/changesets/changelog/types";

/**
 * Reads the change lines of a changeset summary, its frontmatter excluded.
 *
 * @throws {ChangelogFormatError} The summary holds no change line, or a
 * `Migrate:` note out of place.
 */
export function parseChangeset(summary: string): readonly ChangeLine[] {
  const changes = parseChangeLines(summary, {
    hashes: false,
    firstLine: 1,
  });

  if (changes.length === 0) {
    throw new ChangelogFormatError(
      "A changeset summary holds no `- <Verb> <change>` line",
      1,
    );
  }

  return changes;
}
