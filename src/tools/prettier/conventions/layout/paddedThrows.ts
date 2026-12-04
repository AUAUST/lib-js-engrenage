import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { collectPaddingEdits } from "#tools/prettier/utils/collectPaddingEdits.ts";
import { unwrapLabels } from "#tools/prettier/utils/unwrapLabels.ts";
import type { LayoutConvention } from "#tools/prettier/types/LayoutConvention.ts";

function isThrow(node: TSESTree.Node): boolean {
  return unwrapLabels(node).type === AST_NODE_TYPES.ThrowStatement;
}

const paddedThrows: LayoutConvention = (program, text) => {
  return collectPaddingEdits(program, text, (previous, next) => {
    return isThrow(next);
  });
};

export default paddedThrows;
