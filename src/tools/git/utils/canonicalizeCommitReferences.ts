import { assemble } from "@auaust/toolkit/array";

import { parseRepository, type ReferenceContext } from "#foundation/references";
import { commitScissors } from "#tools/git/constants";
import { parseCommitReferenceLine } from "#tools/git/utils/parseCommitReferenceLine.ts";
import { readCommitMessage } from "#tools/git/utils/readCommitMessage.ts";
import { renderCommitReference } from "#tools/git/utils/renderCommitReference.ts";
import type { CommitReference } from "#tools/git/types";

const trailerPattern = /^[\w-]+:\s/u;

interface BodyLine {
  readonly text: string;
  readonly references: readonly CommitReference[];
}

function isComment(line: string) {
  return line.startsWith("#");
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
      repository: repository.toLowerCase() === current?.toLowerCase()
        ? undefined
        : repository,
    },
  };
}

async function readLine(
  text: string,
  context: ReferenceContext,
): Promise<BodyLine> {
  const references = await Promise.all(
    (parseCommitReferenceLine(text) ?? []).map((reference) => {
      return resolveReference(reference, context);
    }),
  );

  const resolved = references.filter((reference) => reference !== undefined);

  return {
    text,
    references: resolved.length === references.length ? resolved : [],
  };
}

function isReference({ references }: BodyLine) {
  return references.length > 0;
}

function splitTrailers(body: readonly BodyLine[]) {
  const start = body.findLastIndex(({ text }) => text === "") + 1;

  const last = body.slice(start);

  const trailers = last.filter((line) => !isReference(line));

  if (
    trailers.length === 0 ||
    !trailers.every(({ text }) => trailerPattern.test(text))
  ) {
    return {
      rest: body,
      trailers: [],
      mixed: false,
    };
  }

  const before = body.slice(0, start);

  const end = before.findLastIndex(({ text }) => text !== "");

  return {
    rest: [...before.slice(0, end + 1), ...last.filter(isReference)],
    trailers: trailers.map(({ text }) => text),
    mixed: trailers.length < last.length,
  };
}

function collapseBlankLines(lines: readonly string[]): string[] {
  const collapsed: string[] = [];

  for (const line of lines) {
    if (line !== "" || (collapsed.length > 0 && collapsed.at(-1) !== "")) {
      collapsed.push(line);
    }
  }

  if (collapsed.at(-1) === "") {
    collapsed.pop();
  }

  return collapsed;
}

function listReferences(rest: readonly BodyLine[]): readonly string[] {
  const references = rest.flatMap((line) => line.references);

  const closes = references.filter(({ relation }) => relation === "closes");

  const closed = new Set(
    closes.map(({ issue }) => {
      return renderCommitReference({ relation: "towards", issue });
    }),
  );

  const towards = references
    .filter(({ relation }) => relation === "towards")
    .map(renderCommitReference)
    .filter((line) => !closed.has(line));

  return [...new Set([...closes.map(renderCommitReference), ...towards])];
}

function isCanonical(rest: readonly BodyLine[], references: readonly string[]) {
  const start = rest.length - references.length;

  return (
    (start === 0 || rest[start - 1]?.text === "") &&
    references.every((line, index) => line === rest[start + index]?.text) &&
    !rest.slice(0, start).some(isReference)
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
  const body = await Promise.all(
    readCommitMessage(message).body.map((line) => readLine(line, context)),
  );

  const { rest, trailers, mixed } = splitTrailers(body);

  const references = listReferences(rest);

  if (references.length === 0 || (!mixed && isCanonical(rest, references))) {
    return;
  }

  const prose = collapseBlankLines(
    rest.filter((line) => !isReference(line)).map(({ text }) => text),
  );

  const all = message.split("\n");

  const scissors = all.indexOf(commitScissors);

  const head = scissors === -1 ? all : all.slice(0, scissors);

  const subject = head.findIndex((line) => {
    return !isComment(line) && line.trimEnd() !== "";
  });

  const comments = head.slice(subject + 1).filter(isComment);

  const rewritten = assemble(
    head.slice(0, subject + 1),
    [prose, references, trailers]
      .filter((paragraphs) => paragraphs.length > 0)
      .flatMap((paragraphs) => {
        return ["", ...paragraphs];
      }),
    comments.length !== 0 && ["", ...comments],
  ).join("\n");

  return scissors === -1
    ? `${rewritten}\n`
    : `${rewritten}\n${all.slice(scissors).join("\n")}`;
}
