import type { SyntaxNode } from "#tools/eslint/effects/types/SyntaxNode.ts";

/**
 * A declaration whose effect doc tag declares its invocation `level`.
 */
export interface EffectDeclaration {
  node: SyntaxNode;
  level: string;
}
