import { filter, join } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { migrationCaps } from "#tools/changesets/changelog/constants";
import { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import type { MigrationNote } from "#tools/changesets/changelog/types";

function countWords({ text, steps }: MigrationNote) {
  return filter(split(join([text, ...steps], " "), /\s+/u), (word) => {
    return word !== "";
  }).length;
}

/**
 * Lists the `migrationCaps` the note at `line` goes over.
 */
export function checkMigrationNote(
  migration: MigrationNote,
  line: number,
): ChangelogFormatError[] {
  const words = countWords(migration);
  const steps = migration.steps.length;
  const problems: ChangelogFormatError[] = [];

  if (words > migrationCaps.words) {
    problems.push(
      new ChangelogFormatError(
        `A Migrate: note holds ${words} words, over the ${migrationCaps.words}-word cap`,
        line,
      ),
    );
  }

  if (steps > migrationCaps.steps) {
    problems.push(
      new ChangelogFormatError(
        `A Migrate: note holds ${steps} steps, over the ${migrationCaps.steps}-step cap`,
        line,
      ),
    );
  }

  return problems;
}
