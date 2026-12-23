import type { SyntaxNode } from "#batiment/typescript/effects/types/SyntaxNode.ts";

/**
 * A use of a binding through the static members it names.
 */
export interface SyntaxAccess {
  /**
   * The outermost node naming the members.
   */
  site: SyntaxNode;
  members: string[];
  invoked: boolean;
  /**
   * The function or class running the use.
   */
  runner: SyntaxNode | undefined;
}
