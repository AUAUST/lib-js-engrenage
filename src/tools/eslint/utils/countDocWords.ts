import type { SourceCode } from "eslint";

import {
  countDescriptionWords,
  type JsdocBlock,
} from "#foundation/jsdoc/index.ts";
import { readJsdocBlock } from "#tools/eslint/utils/readJsdocBlock.ts";
import type { SourceComment } from "#tools/eslint/types/SourceComment.ts";

const counts = new WeakMap<JsdocBlock, number>();

/**
 * The prose words of the description of the JSDoc `comment`, counted on first
 * use and shared by every rule linting its file.
 */
export function countDocWords(
  sourceCode: SourceCode,
  comment: SourceComment,
): number {
  const block = readJsdocBlock(sourceCode, comment);
  const known = counts.get(block);

  if (known !== undefined) {
    return known;
  }

  const count = countDescriptionWords(block.description);

  counts.set(block, count);

  return count;
}
