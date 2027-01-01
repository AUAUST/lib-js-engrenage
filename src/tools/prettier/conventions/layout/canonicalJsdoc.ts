import type { TSESTree } from "@typescript-eslint/types";

import { filterMap } from "@auaust/toolkit/array";
import { split as toolkitSplit } from "@auaust/toolkit/string";

import {
  findCommentLines,
  isJsdocComment,
  parseJsdoc,
} from "#foundation/jsdoc";
import { printCanonicalJsdoc } from "#tools/prettier/utils/printCanonicalJsdoc.ts";
import type { LayoutConvention, LayoutEdit } from "#tools/prettier/types";

function getColumns(indent: string, tabWidth: number): number {
  return toolkitSplit(indent, "").reduce((columns, character) => {
    return columns + (character === "\t" ? tabWidth : 1);
  }, 0);
}

const canonicalJsdoc: LayoutConvention = (
  program,
  text,
  { printWidth, tabWidth, tags },
) => {
  const comments: readonly TSESTree.Comment[] = program.comments ?? [];

  return filterMap(comments, (comment): LayoutEdit | undefined => {
    const [start, end] = comment.range;

    const lines = isJsdocComment(text.slice(start, end))
      ? findCommentLines(text, comment.range)
      : undefined;

    if (lines === undefined) {
      return;
    }

    const [lineStart] = lines;
    const source = text.slice(lineStart, end);
    const block = parseJsdoc(source, lineStart);

    const printed = printCanonicalJsdoc(
      block,
      tags,
      printWidth - getColumns(block.indent, tabWidth),
    );

    if (printed === source) {
      return;
    }

    return {
      kind: "replace",
      start: lineStart,
      end,
      text: printed,
    };
  });
};

export default canonicalJsdoc;
