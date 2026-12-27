import { filter, join, last, map, some } from "@auaust/toolkit/array";
import { min } from "@auaust/toolkit/math";
import {
  startsWith,
  split as toolkitSplit,
  trimEnd,
  trimStart,
} from "@auaust/toolkit/string";

import { isJsdocComment } from "#foundation/jsdoc/utils/isJsdocComment.ts";
import { listCodeRanges } from "#foundation/markdown";
import type { JsdocBlock, JsdocTag } from "#foundation/jsdoc/types";

const indentPattern = /^[\t ]*/;
const spacePattern = /^\s*/;
const tagStartPattern = /(?<!\S)@[^\s@]/g;
const opening = "/**";
const closing = "*/";

interface CommentLine {
  content: string;
  start: number;
}

interface SplitTag {
  name: string;
  lines: string[];
  start: number;
  end: number;
}

export function parseJsdoc(text: string, offset = 0): JsdocBlock {
  const indent = text.match(indentPattern)?.[0] ?? "";

  if (
    !isJsdocComment(text.slice(indent.length)) ||
    text.indexOf(closing, indent.length + opening.length) !==
      text.length - closing.length
  ) {
    throw new Error(`Expected one JSDoc comment, got: ${text}`);
  }

  return {
    range: [offset + indent.length, offset + text.length],
    indent,
    ...splitTags(splitLines(text), offset),
  };
}

function splitLines(text: string): CommentLine[] {
  const lines = toolkitSplit(text, "\n");
  const split: CommentLine[] = [];

  let lineStart = 0;

  for (const [index, line] of lines.entries()) {
    const leading = line.match(spacePattern)?.[0].length ?? 0;

    let rest = line.replace(/\r+$/, "").slice(leading);

    const delimiter = index === 0 ? opening : readDelimiter(rest);

    rest = rest.slice(delimiter.length);

    const spacing = delimiter === ""
      ? 0
      : min(rest.match(spacePattern)?.[0].length ?? 0, 1);

    rest = rest.slice(spacing);

    if (index === lines.length - 1) {
      rest = trimEnd(rest).slice(0, -closing.length);
    }

    split.push({
      content: rest,
      start: lineStart + leading + delimiter.length + spacing,
    });

    lineStart += line.length + 1;
  }

  return split;
}

function readDelimiter(rest: string): string {
  return startsWith(rest, "*") && !startsWith(rest, closing) ? "*" : "";
}

function listTagStarts(lines: readonly CommentLine[]): number[][] {
  const body = join(
    map(lines, ({ content }) => content),
    "\n",
  );

  const code = listCodeRanges(body);

  const starts = filter(
    map([...body.matchAll(tagStartPattern)], ({ index }) => {
      return index;
    }),
    (index) => {
      return !some(code, ({ start, end }) => {
        return start <= index && index < end;
      });
    },
  );

  const perLine: number[][] = [];

  let lineStart = 0;

  for (const { content } of lines) {
    const from = lineStart;
    const to = from + content.length;

    perLine.push(
      map(
        filter(starts, (index) => {
          return from <= index && index < to;
        }),
        (index) => index - from,
      ),
    );

    lineStart = to + 1;
  }

  return perLine;
}

function splitTags(
  lines: readonly CommentLine[],
  offset: number,
): Pick<JsdocBlock, "description" | "tags"> {
  const descriptionLines: string[] = [];
  const tags: SplitTag[] = [];

  const lineTagStarts = listTagStarts(lines);

  for (const [lineIndex, { content, start }] of lines.entries()) {
    const contentStart = offset + start;
    const tagStarts = lineTagStarts[lineIndex] ?? [];

    if (tagStarts[0] !== 0) {
      const piece = content.slice(0, tagStarts[0]);
      const owner = last(tags);

      if (owner == null) {
        descriptionLines.push(piece);
      } else {
        owner.lines.push(piece);
        owner.end = getPieceEnd(piece, contentStart) ?? owner.end;
      }
    }

    for (const [index, tagStart] of tagStarts.entries()) {
      const piece = content.slice(tagStart, tagStarts[index + 1]);
      const [name = ""] = toolkitSplit(piece.slice(1), /\s/, 1);

      tags.push({
        name,
        lines: [trimStart(piece.slice(name.length + 1))],
        start: contentStart + tagStart,
        end: contentStart + tagStart + trimEnd(piece).length,
      });
    }
  }

  return {
    description: trimEnd(
      join(descriptionLines, "\n").replace(/^(?:[\t ]*\n)+/, ""),
    ),
    tags: map(tags, ({ name, lines, start, end }) => {
      return {
        name,
        text: trimEnd(join(lines, "\n")),
        range: [start, end],
      } satisfies JsdocTag;
    }),
  };
}

function getPieceEnd(piece: string, pieceStart: number): number | undefined {
  const trimmed = trimEnd(piece);

  return trimmed === "" ? undefined : pieceStart + trimmed.length;
}
