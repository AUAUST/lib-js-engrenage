import { at, last } from "@auaust/toolkit/array";

import type { SyntaxNode } from "#batiment/typescript/effects/types";

const patternTypes: ReadonlySet<string> = new Set([
  "ArrayPattern",
  "ObjectPattern",
  "RestElement",
]);

/**
 * Whether the last node of `chain`, ancestors first, is assigned, destructured
 * into, updated or deleted.
 */
export function isWritten(chain: readonly SyntaxNode[]): boolean {
  const child = last(chain);
  const parent = at(chain, -2);

  if (child === undefined || parent === undefined) {
    return false;
  }

  switch (parent.type) {
    case "AssignmentExpression":
    case "ForOfStatement":
    case "ForInStatement": {
      return parent.left === child;
    }

    case "UpdateExpression": {
      return true;
    }

    case "UnaryExpression": {
      return parent.operator === "delete";
    }

    case "AssignmentPattern": {
      return parent.left === child && isWritten(chain.slice(0, -1));
    }

    case "Property": {
      return (
        parent.value === child &&
        at(chain, -3)?.type === "ObjectPattern" &&
        isWritten(chain.slice(0, -1))
      );
    }

    default: {
      return patternTypes.has(parent.type) && isWritten(chain.slice(0, -1));
    }
  }
}
