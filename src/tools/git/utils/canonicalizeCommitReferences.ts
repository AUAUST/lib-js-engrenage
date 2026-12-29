import {
  every,
  filter,
  findLastIndex,
  flatMap,
  map,
  some,
  toDeduplicated,
  last as toolkitLast,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { readBodyLine } from "#tools/git/utils/readBodyLine.ts";
import { readCommitMessage } from "#tools/git/utils/readCommitMessage.ts";
import { renderCommitReference } from "#tools/git/utils/renderCommitReference.ts";
import { replaceCommitBody } from "#tools/git/utils/replaceCommitBody.ts";
import type { ReferenceContext } from "#foundation/references";
import type { BodyLine } from "#tools/git/types";

const trailerPattern = /^[\w-]+:\s/u;

function isReference({ references }: BodyLine) {
  return references.length > 0;
}

function splitTrailers(body: readonly BodyLine[]) {
  const start = findLastIndex(body, ({ text }) => text === "") + 1;

  const last = body.slice(start);

  const trailers = filter(last, (line) => !isReference(line));

  if (
    trailers.length === 0 ||
    !every(trailers, ({ text }) => trailerPattern.test(text))
  ) {
    return {
      rest: body,
      trailers: [],
      mixed: false,
    };
  }

  const before = body.slice(0, start);

  const end = findLastIndex(before, ({ text }) => text !== "");

  return {
    rest: [...before.slice(0, end + 1), ...filter(last, isReference)],
    trailers: map(trailers, ({ text }) => text),
    mixed: trailers.length < last.length,
  };
}

function collapseBlankLines(lines: readonly string[]): string[] {
  const collapsed: string[] = [];

  for (const line of lines) {
    if (
      line !== "" ||
      (collapsed.length > 0 && toolkitLast(collapsed) !== "")
    ) {
      collapsed.push(line);
    }
  }

  if (toolkitLast(collapsed) === "") {
    collapsed.pop();
  }

  return collapsed;
}

function listReferences(rest: readonly BodyLine[]): readonly string[] {
  const references = flatMap(rest, (line) => line.references);

  const closes = filter(references, ({ relation }) => relation === "closes");

  const closed = new Set(
    map(closes, ({ issue }) => {
      return renderCommitReference({ relation: "towards", issue });
    }),
  );

  const towards = filter(
    map(
      filter(references, ({ relation }) => {
        return relation === "towards";
      }),
      renderCommitReference,
    ),
    (line) => !closed.has(line),
  );

  return toDeduplicated([...map(closes, renderCommitReference), ...towards]);
}

function isCanonical(rest: readonly BodyLine[], references: readonly string[]) {
  const start = rest.length - references.length;

  return (
    (start === 0 || rest[start - 1]?.text === "") &&
    every(references, (line, index) => line === rest[start + index]?.text) &&
    !some(rest.slice(0, start), isReference)
  );
}

/**
 * Gathers the body lines holding only references into one paragraph of canonical
 * lines before the trailers; a line naming an unregistered short name stays prose.
 *
 * @returns The rewritten message, or `undefined` when nothing changes.
 */
export async function canonicalizeCommitReferences(
  message: string,
  context: ReferenceContext,
): Promise<string | undefined> {
  const body = await awaitAll(
    map(readCommitMessage(message).body, (line) => readBodyLine(line, context)),
  );

  const { rest, trailers, mixed } = splitTrailers(body);

  const references = listReferences(rest);

  if (references.length === 0 || (!mixed && isCanonical(rest, references))) {
    return;
  }

  const prose = collapseBlankLines(
    map(
      filter(rest, (line) => !isReference(line)),
      ({ text }) => text,
    ),
  );

  return replaceCommitBody(message, [prose, references, trailers]);
}
