import type { TSESTree } from "@typescript-eslint/types";

import { filterMap } from "@auaust/toolkit/array";

import { collectStatementPairs } from "#tools/prettier/utils/collectStatementPairs.ts";
import { createPaddingEdit } from "#tools/prettier/utils/createPaddingEdit.ts";
import type { LayoutEdit } from "#tools/prettier/types/LayoutEdit.ts";

export function collectPaddingEdits(
  program: TSESTree.Program,
  text: string,
  isPadded: (previous: TSESTree.Node, next: TSESTree.Node) => boolean,
): readonly LayoutEdit[] {
  return filterMap(collectStatementPairs(program), ({ previous, next }) => {
    if (isPadded(previous, next)) {
      return createPaddingEdit(program, text, previous, next);
    }
  });
}
