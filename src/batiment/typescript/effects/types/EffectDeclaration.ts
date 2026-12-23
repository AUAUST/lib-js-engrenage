import type { SyntaxNode } from "#batiment/typescript/effects/types/SyntaxNode.ts";

/**
 * A declaration whose effect doc tag declares its invocation `level`.
 */
export interface EffectDeclaration {
  node: SyntaxNode;
  level: string;
}
