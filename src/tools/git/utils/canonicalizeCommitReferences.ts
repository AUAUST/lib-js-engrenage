import {
  assemble,
  every,
  filter,
  findIndex,
  findLastIndex,
  flatMap,
  indexOf,
  join,
  map,
  some,
  toDeduplicated,
  last as toolkitLast,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import {
  split,
  startsWith,
  toLowerCase,
  trimEnd,
} from "@auaust/toolkit/string";

import {
  parseRepository,
  type CommitReference,
  type ReferenceContext,
} from "#foundation/references";
import { commitScissors } from "#tools/git/constants";
import { parseCommitReferenceLine } from "#tools/git/utils/parseCommitReferenceLine.ts";
import { readCommitMessage } from "#tools/git/utils/readCommitMessage.ts";
import { renderCommitReference } from "#tools/git/utils/renderCommitReference.ts";

const trailerPattern = /^[\w-]+:\s/u;

interface BodyLine {
  readonly text: string;
  readonly references: readonly CommitReference[];
}

function isComment(line: string) {
  return startsWith(line, "#");
}

async function resolveReference(
  { relation, issue }: CommitReference,
  context: ReferenceContext,
): Promise<CommitReference | undefined> {
  if (issue.repository === undefined) {
    return { relation, issue };
  }

  let repository = parseRepository(issue.repository);

  if (repository === undefined) {
    const registry = await context.registry();

    repository = registry.get(issue.repository);
  }

  if (repository === undefined) {
    return;
  }

  const current = await context.repository();

  return {
    relation,
    issue: {
      ...issue,
      repository: toLowerCase(repository) === toLowerCase(current)
        ? undefined
        : repository,
    },
  };
}

async function readLine(
  text: string,
  context: ReferenceContext,
): Promise<BodyLine> {
  const references = await awaitAll(
    map(parseCommitReferenceLine(text) ?? [], (reference) => {
      return resolveReference(reference, context);
    }),
  );

  const resolved = filter(references, (reference) => reference !== undefined);

  return {
    text,
    references: resolved.length === references.length ? resolved : [],
  };
}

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
    map(readCommitMessage(message).body, (line) => readLine(line, context)),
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

  const all = split(message, "\n");

  const scissors = indexOf(all, commitScissors);

  const head = scissors === -1 ? all : all.slice(0, scissors);

  const subject = findIndex(head, (line) => {
    return !isComment(line) && trimEnd(line) !== "";
  });

  const comments = filter(head.slice(subject + 1), isComment);

  const rewritten = join(
    assemble(
      head.slice(0, subject + 1),
      flatMap(
        filter([prose, references, trailers], (paragraphs) => {
          return paragraphs.length > 0;
        }),
        (paragraphs) => {
          return ["", ...paragraphs];
        },
      ),
      comments.length !== 0 && ["", ...comments],
    ),
    "\n",
  );

  return scissors === -1
    ? `${rewritten}\n`
    : `${rewritten}\n${join(all.slice(scissors), "\n")}`;
}
