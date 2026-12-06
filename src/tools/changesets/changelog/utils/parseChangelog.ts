import { splitSections } from "#foundation/markdown";
import { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import { parseChangeLines } from "#tools/changesets/changelog/utils/parseChangeLines.ts";
import type { ChangelogRelease } from "#tools/changesets/changelog/types";

function countLines(text: string): number {
  return text.split("\n").length;
}

/**
 * Reads the releases of a changelog, newest first as written: each `## <version>`
 * section with its change lines, what precedes the first one ignored.
 *
 * @throws {ChangelogFormatError} The changelog has releases but no change line,
 * as one in another format, or a `Migrate:` note out of place.
 */
export function parseChangelog(markdown: string): readonly ChangelogRelease[] {
  const releases = splitSections(markdown, 2).flatMap(
    ({ name, start, source }) => {
      if (name == null) {
        return [];
      }

      const firstLine = countLines(markdown.slice(0, start));

      return {
        version: name,
        firstLine,
        changes: parseChangeLines(source, {
          hashes: true,
          firstLine,
        }),
      };
    },
  );

  const [first] = releases;

  if (first != null && releases.every(({ changes }) => changes.length === 0)) {
    throw new ChangelogFormatError(
      "A changelog holds releases but no `- <Verb> <change>` line",
      first.firstLine,
    );
  }

  return releases.map(({ version, changes }) => {
    return { version, changes };
  });
}
