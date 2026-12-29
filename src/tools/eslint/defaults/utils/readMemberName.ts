import type { TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

/**
 * Returns the source of `member`'s key, or `signature` when it has none.
 */
export function readMemberName(
  sourceCode: SourceCode,
  member: TSESTree.TypeElement,
): string {
  // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
  return "key" in member
    ? sourceCode.getText(member.key as never)
    : "signature";
}
