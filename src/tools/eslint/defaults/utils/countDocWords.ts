import type { SourceCode } from "eslint";

import { cache } from "@auaust/toolkit/function";

import { countDescriptionWords, type JsdocBlock } from "#foundation/jsdoc";
import { readJsdocBlock } from "#tools/eslint/defaults/utils/readJsdocBlock.ts";
import type { SourceComment } from "#tools/eslint/defaults/types";

function countBlockWords(block: JsdocBlock): number {
  return countDescriptionWords(block.description);
}

const countedWords = cache(countBlockWords);

/**
 * The prose words of the description of the JSDoc `comment`, counted on first
 * use and shared by every rule linting its file.
 */
export function countDocWords(
  sourceCode: SourceCode,
  comment: SourceComment,
): number {
  return countedWords(readJsdocBlock(sourceCode, comment));
}
