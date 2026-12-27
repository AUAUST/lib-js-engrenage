import { filter, join, last } from "@auaust/toolkit/array";
import { hasOwn, keys } from "@auaust/toolkit/object";
import { split, trim, trimStart } from "@auaust/toolkit/string";

import {
  changeVerbs,
  migrationCaps,
} from "#tools/changesets/changelog/constants";
import { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import { parseChangeLines } from "#tools/changesets/changelog/utils/parseChangeLines.ts";
import type {
  ChangeLine,
  CheckedSummary,
  MigrationNote,
} from "#tools/changesets/changelog/types";

interface Block {
  readonly start: number;
  readonly nested: readonly number[];
  readonly end: number;
}

const outsideFormat = "Text outside the changeset format, which holds only `- <Verb>[!] <change>` lines, each with an optional indented `Migrate:` note";

function isNested(line: string) {
  return trimStart(line) !== line;
}

function listBlocks(lines: readonly string[]): Block[] {
  const blocks: Block[] = [];

  for (const [index, line] of lines.entries()) {
    if (trim(line) === "") {
      continue;
    }

    const current = last(blocks);

    if (current == null || !isNested(line)) {
      blocks.push({
        start: index,
        nested: [],
        end: index + 1,
      });
    } else {
      blocks[blocks.length - 1] = {
        ...current,
        nested: [...current.nested, index],
        end: index + 1,
      };
    }
  }

  return blocks;
}

function countWords({ text, steps }: MigrationNote) {
  return filter(split(join([text, ...steps], " "), /\s+/u), (word) => {
    return word !== "";
  }).length;
}

function readChange(source: string, firstLine: number): ChangeLine | undefined {
  return parseChangeLines(source, { hashes: false, firstLine })[0];
}

function checkMigration(migration: MigrationNote, line: number) {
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

function checkBlock(
  lines: readonly string[],
  { start, nested, end }: Block,
  firstLine: number,
): { change?: ChangeLine; problems: ChangelogFormatError[] } {
  const top = lines[start] ?? "";
  const line = firstLine + start;

  if (isNested(top)) {
    return { problems: [new ChangelogFormatError(outsideFormat, line)] };
  }

  let change: ChangeLine | undefined;

  try {
    change = readChange(join(lines.slice(start, end), "\n"), line);
  } catch (error) {
    if (error instanceof ChangelogFormatError) {
      return { problems: [error] };
    }

    throw error;
  }

  if (change == null) {
    return { problems: [new ChangelogFormatError(outsideFormat, line)] };
  }

  const problems: ChangelogFormatError[] = [];

  if (!hasOwn(changeVerbs, change.verb)) {
    problems.push(
      new ChangelogFormatError(
        `\`${change.verb}\` is no changelog verb: ${join(keys(changeVerbs), ", ")}`,
        line,
      ),
    );
  }

  const [first] = nested;

  if (first == null) {
    return { change, problems };
  }

  const noteLine = firstLine + first;

  const opensNote = (
    readChange(`${top}\n${lines[first]}`, line)?.migration != null
  );

  if (change.migration == null || !opensNote) {
    problems.push(new ChangelogFormatError(outsideFormat, noteLine));
  } else {
    problems.push(...checkMigration(change.migration, noteLine));
  }

  return { change, problems };
}

/**
 * Reads a changeset summary strictly: each line a `- <Verb>[!] <change>` line
 * opening with a changelog verb, optionally followed by one indented `Migrate:`
 * note within `migrationCaps`; `firstLine` numbers the summary's first line.
 */
export function checkChangesetSummary(
  summary: string,
  firstLine: number,
): CheckedSummary {
  const lines = split(summary, /\r?\n/u);
  const changes: ChangeLine[] = [];
  const problems: ChangelogFormatError[] = [];

  for (const block of listBlocks(lines)) {
    const checked = checkBlock(lines, block, firstLine);

    if (checked.change != null) {
      changes.push(checked.change);
    }

    problems.push(...checked.problems);
  }

  return { changes, problems };
}
