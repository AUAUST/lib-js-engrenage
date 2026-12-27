import { includes } from "@auaust/toolkit/array";

import { classNodeTypes } from "#batiment/typescript/effects/constants";
import type { SyntaxNode } from "#batiment/typescript/effects/types";

/**
 * Whether `parent` invokes `child`: as a callee, a template tag, a decorator or
 * the class a class extends.
 */
export function isInvokedBy(parent: SyntaxNode, child: SyntaxNode): boolean {
  const type: string = parent.type;

  if (type === "CallExpression" || type === "NewExpression") {
    return "callee" in parent && parent.callee === child;
  }

  if (type === "TaggedTemplateExpression") {
    return "tag" in parent && parent.tag === child;
  }

  if (type === "Decorator") {
    return "expression" in parent && parent.expression === child;
  }

  return (
    includes(classNodeTypes, type) &&
    "superClass" in parent &&
    parent.superClass === child
  );
}
