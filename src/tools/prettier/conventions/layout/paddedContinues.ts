import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { collectPaddingEdits } from "#tools/prettier/utils/collectPaddingEdits.ts";
import { unwrapLabels } from "#tools/prettier/utils/unwrapLabels.ts";
import type { LayoutConvention } from "#tools/prettier/types/LayoutConvention.ts";

function isContinue(node: TSESTree.Node): boolean {
  return unwrapLabels(node).type === AST_NODE_TYPES.ContinueStatement;
}

const paddedContinues: LayoutConvention = (program, text) => {
  return collectPaddingEdits(program, text, (previous, next) => {
    return isContinue(previous) || isContinue(next);
  });
};

export default paddedContinues;
