import type { TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

import { findLast } from "@auaust/toolkit/array";

import { isJsdocBlock } from "#tools/eslint/defaults/utils/isJsdocBlock.ts";
import type { SourceComment } from "#tools/eslint/defaults/types";

export function findJsdocBlock(
  sourceCode: SourceCode,
  node: TSESTree.Node,
): SourceComment | undefined {
  // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
  return findLast(sourceCode.getCommentsBefore(node as never), isJsdocBlock);
}
