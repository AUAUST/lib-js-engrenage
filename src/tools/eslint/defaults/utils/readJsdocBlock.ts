import type { SourceCode } from "eslint";

import { cache } from "@auaust/toolkit/function";

import { parseJsdoc, type JsdocBlock } from "#foundation/jsdoc";
import type { SourceComment } from "#tools/eslint/defaults/types";

function parseComment(
  comment: SourceComment,
  sourceCode: SourceCode,
): JsdocBlock {
  if (comment.range === undefined) {
    throw new Error("ESLint gave a comment without its range");
  }

  const [start, end] = comment.range;

  return parseJsdoc(sourceCode.text.slice(start, end), start);
}

const parsedComment = cache(parseComment);

/**
 * The parse of the JSDoc `comment`, created on first use and shared by every
 * rule linting its file.
 */
export function readJsdocBlock(
  sourceCode: SourceCode,
  comment: SourceComment,
): JsdocBlock {
  return parsedComment(comment, sourceCode);
}
