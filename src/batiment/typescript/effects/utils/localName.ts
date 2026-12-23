import type { SyntaxNode } from "#batiment/typescript/effects/types";

/**
 * The variable `pattern` binds, its default value aside; `undefined` when it
 * destructures further.
 */
export function localName(pattern: SyntaxNode): string | undefined {
  if (pattern.type === "Identifier") {
    return pattern.name;
  }

  return pattern.type === "AssignmentPattern" &&
    pattern.left.type === "Identifier"
    ? pattern.left.name
    : undefined;
}
