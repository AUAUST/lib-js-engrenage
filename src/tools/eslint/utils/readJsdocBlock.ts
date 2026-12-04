import type { SourceCode } from "eslint";

import { parseJsdoc, type JsdocBlock } from "#foundation/jsdoc/index.ts";
import type { SourceComment } from "#tools/eslint/types/SourceComment.ts";

const blocks = new WeakMap<SourceComment, JsdocBlock>();

/**
 * The parse of the JSDoc `comment`, created on first use and shared by every
 * rule linting its file.
 */
export function readJsdocBlock(
  sourceCode: SourceCode,
  comment: SourceComment,
): JsdocBlock {
  const known = blocks.get(comment);

  if (known !== undefined) {
    return known;
  }

  if (comment.range === undefined) {
    throw new Error("ESLint gave a comment without its range");
  }

  const [start, end] = comment.range;
  const block = parseJsdoc(sourceCode.text.slice(start, end), start);

  blocks.set(comment, block);

  return block;
}
