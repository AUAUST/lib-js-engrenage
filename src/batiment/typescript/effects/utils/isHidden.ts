import type { Scope } from "eslint";

import { some } from "@auaust/toolkit/array";

import {
  freshTypes,
  reassignableKinds,
} from "#batiment/typescript/effects/constants";
import { unwrapExpression } from "#batiment/typescript/effects/utils/unwrapExpression.ts";
import type { SyntaxNode } from "#batiment/typescript/effects/types";

function isFresh(expression: SyntaxNode | null | undefined): boolean {
  const node = unwrapExpression(expression);

  return node != null && freshTypes.has(node.type);
}

/**
 * Whether the value `variable` holds is one a call result or a reassignment
 * hides: a `const` initialized, or a `let` or `var` assigned, with anything
 * but a fresh value.
 */
export function isHidden(variable: Scope.Variable): boolean {
  const [definition] = variable.defs;

  if (definition?.type !== "Variable") {
    return false;
  }

  return reassignableKinds.has(definition.parent.kind)
    ? some(variable.references, ({ writeExpr }) => {
        return writeExpr != null && !isFresh(writeExpr);
      })
    : !isFresh(definition.node.init);
}
