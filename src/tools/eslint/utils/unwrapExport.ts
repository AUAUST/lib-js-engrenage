import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

/**
 * The declaration `statement` exports, or `statement` itself when it exports none.
 */
export function unwrapExport(
  statement: TSESTree.ProgramStatement,
): TSESTree.Node {
  if (
    (statement.type === AST_NODE_TYPES.ExportNamedDeclaration ||
      statement.type === AST_NODE_TYPES.ExportDefaultDeclaration) &&
    statement.declaration != null
  ) {
    return statement.declaration;
  }

  return statement;
}
