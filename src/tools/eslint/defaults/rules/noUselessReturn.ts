import type { Rule } from "eslint";

import { findReportedNode } from "#tools/eslint/defaults/utils/findReportedNode.ts";
import { replaceRule } from "#tools/eslint/defaults/utils/replaceRule.ts";
import type { ReportDescriptor } from "#tools/eslint/defaults/types";

function isOnlyCatchStatement(
  descriptor: ReportDescriptor,
  { sourceCode }: Rule.RuleContext,
): boolean {
  const node = findReportedNode(sourceCode, descriptor);

  if (node?.type !== "ReturnStatement") {
    return false;
  }

  const [clause, block] = sourceCode.getAncestors(node).slice(-2);

  return (
    clause?.type === "CatchClause" &&
    block?.type === "BlockStatement" &&
    block.body.length === 1
  );
}

export const noUselessReturn = replaceRule("no-useless-return", [], {
  ignoreReport: isOnlyCatchStatement,
});
