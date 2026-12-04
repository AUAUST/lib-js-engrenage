import type { EffectState } from "#batiment/effects/index.ts";
import type { SyntaxNode } from "#tools/eslint/effects/types/SyntaxNode.ts";

/**
 * Who owns the state of the `this` expression ending `chain`, ancestors first.
 */
export function stateOfReceiver(chain: readonly SyntaxNode[]): EffectState {
  for (let index = chain.length - 2; index >= 0; index -= 1) {
    const ancestor = chain[index];

    if (ancestor === undefined) {
      break;
    }

    if (
      ancestor.type === "FunctionDeclaration" ||
      ancestor.type === "FunctionExpression"
    ) {
      const method = chain[index - 1];

      // @debt `this` in a function other than a class member counts as received, though a function bound or called as a constructor owns it
      if (method?.type !== "MethodDefinition") {
        return "received";
      }

      return method.kind === "constructor"
        ? "own"
        : method.static
          ? "unit-private"
          : "received";
    }

    if (ancestor.type === "StaticBlock") {
      return "unit-private";
    }

    const type: string = ancestor.type;

    if (
      (type === "PropertyDefinition" || type === "AccessorProperty") &&
      "value" in ancestor &&
      ancestor.value === chain[index + 1]
    ) {
      // @debt `this` in an arrow function an instance field holds counts as the field's own, though the arrow runs as a method does, on a received instance
      return "static" in ancestor && ancestor.static ? "unit-private" : "own";
    }
  }

  return "own";
}
