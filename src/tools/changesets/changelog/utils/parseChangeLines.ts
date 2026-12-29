import { map } from "@auaust/toolkit/array";
import { filter } from "@auaust/toolkit/object";
import { split, trim, trimEnd, trimStart } from "@auaust/toolkit/string";

import { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import type { ChangeLine } from "#tools/changesets/changelog/types";

interface NoteDraft {
  text: string;
  steps: string[];
}

interface ChangeDraft {
  readonly verb: string;
  readonly breaking: boolean;
  readonly description: string;
  readonly hash: string | undefined;
  note: NoteDraft | undefined;
}

// @debt accepts any word as the verb, so a changelog release bulleted in another format, such as `- Removed foo`, reads as change lines and its breaking changes go unmarked instead of failing
const changePattern = /^- (?<verb>\p{L}+)(?<mark>!?) (?<description>.*\S)$/u;

const hashPattern = /^(?<description>.*\S) \((?<hash>[\da-f]{7,40})\)$/u;

const migrationPattern = /^(?:- )?Migrate:(?<text>.*)$/u;

const stepPattern = /^\d+\. (?<step>.*\S)$/u;

function readChange(line: string, hashes: boolean): ChangeDraft | undefined {
  const change = changePattern.exec(line)?.groups;

  if (change?.verb == null || change.description == null) {
    return;
  }

  const hashed = hashes
    ? hashPattern.exec(change.description)?.groups
    : undefined;

  return {
    verb: change.verb,
    breaking: change.mark === "!",
    description: hashed?.description ?? change.description,
    hash: hashed?.hash,
    note: undefined,
  };
}

function appendText(text: string, addition: string): string {
  return text === "" ? addition : `${text} ${addition}`;
}

function continueNote(note: NoteDraft, content: string) {
  const step = stepPattern.exec(content)?.groups?.step;

  if (step != null) {
    return void note.steps.push(step);
  }

  const last = note.steps.length - 1;

  if (last < 0) {
    note.text = appendText(note.text, content);
  } else {
    note.steps[last] = appendText(note.steps[last] ?? "", content);
  }
}

function openNote(
  change: ChangeDraft | undefined,
  text: string,
  line: number,
): ChangeDraft {
  if (change == null) {
    throw new ChangelogFormatError(
      "A Migrate: note stands under no change line",
      line,
    );
  }

  if (change.note != null) {
    throw new ChangelogFormatError(
      "A change line holds a second Migrate: note",
      line,
    );
  }

  return {
    ...change,
    note: { text, steps: [] },
  };
}

function toChangeLine({
  verb,
  breaking,
  description,
  hash,
  note,
}: ChangeDraft): ChangeLine {
  return {
    verb,
    breaking,
    description,
    ...filter({ hash, migration: note }),
  };
}

// @debt reads lines one by one, so a `- <Word> …` line inside a fenced code block counts as a change line
/**
 * Reads the `- <Verb>[!] <change>` lines of `source` and the `Migrate:` note
 * under each, other text being noise.
 *
 * @throws {ChangelogFormatError} A `Migrate:` note stands under no change line,
 * or a change line holds a second one.
 */
export function parseChangeLines(
  source: string,
  { hashes, firstLine }: { hashes: boolean; firstLine: number },
): ChangeLine[] {
  const changes: ChangeDraft[] = [];

  let current: ChangeDraft | undefined;

  for (const [index, raw] of split(source, /\r?\n/u).entries()) {
    const line = trimEnd(raw);
    const content = trimStart(line);

    if (content === "") {
      continue;
    }

    if (content === line) {
      current = readChange(line, hashes);

      if (current != null) {
        changes.push(current);
      }

      continue;
    }

    const migration = migrationPattern.exec(content)?.groups;

    if (migration != null) {
      current = openNote(
        current,
        trim(migration.text ?? ""),
        firstLine + index,
      );

      changes[changes.length - 1] = current;

      continue;
    }

    if (current?.note != null) {
      continueNote(current.note, content);
    }
  }

  return map(changes, toChangeLine);
}
