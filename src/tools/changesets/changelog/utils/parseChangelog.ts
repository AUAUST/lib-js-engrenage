import { flatMap, some } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { listBlocks, splitSections } from "#foundation/markdown";
import { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import { parseChangeLines } from "#tools/changesets/changelog/utils/parseChangeLines.ts";
import type { ChangelogRelease } from "#tools/changesets/changelog/types";

function countLines(text: string): number {
  return split(text, "\n").length;
}

function holdsContent(source: string): boolean {
  return some(listBlocks(source), ({ kind }) => {
    return kind !== "heading";
  });
}

/**
 * Reads the releases of a changelog `reads` selects, every one by default,
 * newest first as written: each `## <version>` section with its change lines,
 * what precedes the first one ignored.
 *
 * @throws {ChangelogFormatError} A selected release holds text besides headings
 * but no change line, as one in another format, or a `Migrate:` note out of place.
 */
export function parseChangelog(
  markdown: string,
  { reads = () => true }: { reads?(version: string): boolean } = {},
): readonly ChangelogRelease[] {
  return flatMap(splitSections(markdown, 2), ({ name, start, source }) => {
    if (name == null || !reads(name)) {
      return [];
    }

    const firstLine = countLines(markdown.slice(0, start));

    const changes = parseChangeLines(source, {
      hashes: true,
      firstLine,
    });

    if (changes.length === 0 && holdsContent(source)) {
      throw new ChangelogFormatError(
        `Release ${name} holds no \`- <Verb> <change>\` line`,
        firstLine,
      );
    }

    return { version: name, changes };
  });
}
