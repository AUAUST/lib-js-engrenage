import { flatMap, map } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";

import { staticKeyName } from "#batiment/typescript/effects/utils/staticKeyName.ts";
import { unwrapExpression } from "#batiment/typescript/effects/utils/unwrapExpression.ts";
import type { SyntaxNode } from "#batiment/typescript/effects/types";

/**
 * The value `expression` states with literals alone, arrays and objects included;
 * `undefined` for any other and for each such part.
 */
export function literalValue(
  expression: SyntaxNode | null | undefined,
): unknown {
  const node = unwrapExpression(expression);

  switch (node?.type) {
    case "Literal": {
      return node.value;
    }

    case "TemplateLiteral": {
      return node.expressions.length === 0
        ? node.quasis[0]?.value.cooked
        : undefined;
    }

    case "ArrayExpression": {
      return map(node.elements, (element) => literalValue(element));
    }

    case "ObjectExpression": {
      return record(
        flatMap(node.properties, (property) => {
          if (property.type !== "Property") {
            return [];
          }

          const name = staticKeyName(property);

          return name === undefined
            ? []
            : [[name, literalValue(property.value)] as const];
        }),
      );
    }

    default:
  }
}
