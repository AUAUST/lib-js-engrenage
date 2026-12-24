import type { SourceCode } from "eslint";

import type { ReportDescriptor } from "#tools/eslint/defaults/types";

// @debt ESLint types a report's node as a bare `JSSyntaxElement` without `parent`, so the ESTree node is found again from its start location
export function findReportedNode(
  sourceCode: SourceCode,
  descriptor: ReportDescriptor,
) {
  const start = "node" in descriptor ? descriptor.node.loc?.start : undefined;

  return start === undefined
    ? null
    : sourceCode.getNodeByRangeIndex(sourceCode.getIndexFromLoc(start));
}
