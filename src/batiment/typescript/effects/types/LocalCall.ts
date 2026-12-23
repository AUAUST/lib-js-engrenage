import type { SyntaxNode } from "#batiment/typescript/effects/types/SyntaxNode.ts";

/**
 * A call to the local function or class `callee`, named `name`, at `node`.
 */
export interface LocalCall {
  callee: SyntaxNode;
  node: SyntaxNode;
  name: string;
}
