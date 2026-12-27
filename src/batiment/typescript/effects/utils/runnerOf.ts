import { includes } from "@auaust/toolkit/array";

import { functionNodeTypes } from "#batiment/typescript/effects/constants";
import { isInvokedBy } from "#batiment/typescript/effects/utils/isInvokedBy.ts";
import type { SyntaxNode } from "#batiment/typescript/effects/types";

/**
 * The function or class whose invocation runs the last node of `chain`, ancestors
 * first; `undefined` at module evaluation. Constructors and instance fields run
 * with their class, IIFEs in place.
 */
export function runnerOf(chain: readonly SyntaxNode[]): SyntaxNode | undefined {
  for (let index = chain.length - 2; index >= 0; index -= 1) {
    const ancestor = chain[index];
    const child = chain[index + 1];

    if (ancestor === undefined || child === undefined) {
      return;
    }

    const parent = chain[index - 1];

    if (includes(functionNodeTypes, ancestor.type)) {
      if (parent !== undefined && isInvokedBy(parent, ancestor)) {
        continue;
      }

      return parent?.type === "MethodDefinition" &&
        parent.kind === "constructor"
        ? chain[index - 3]
        : ancestor;
    }

    const type: string = ancestor.type;

    if (
      (type === "PropertyDefinition" || type === "AccessorProperty") &&
      "static" in ancestor &&
      !ancestor.static &&
      "value" in ancestor &&
      ancestor.value === child
    ) {
      return chain[index - 2];
    }
  }
}
