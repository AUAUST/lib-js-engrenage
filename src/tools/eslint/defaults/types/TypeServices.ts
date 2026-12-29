import type { TSESTree } from "@typescript-eslint/types";
import type { Node, Program } from "typescript";

/**
 * The types of a linted file: its program, and the node TypeScript has for
 * each of the linter's.
 */
export interface TypeServices {
  readonly program: Program;
  tsNodeOf(node: TSESTree.Node): Node;
}
