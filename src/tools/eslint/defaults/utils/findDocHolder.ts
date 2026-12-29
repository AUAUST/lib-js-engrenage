import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

const expressionTypes: ReadonlySet<string> = new Set([
  AST_NODE_TYPES.FunctionExpression,
  AST_NODE_TYPES.ArrowFunctionExpression,
  AST_NODE_TYPES.TSEmptyBodyFunctionExpression,
  AST_NODE_TYPES.TSFunctionType,
]);

const memberTypes: ReadonlySet<string> = new Set([
  AST_NODE_TYPES.MethodDefinition,
  AST_NODE_TYPES.TSAbstractMethodDefinition,
  AST_NODE_TYPES.Property,
  AST_NODE_TYPES.PropertyDefinition,
  AST_NODE_TYPES.TSTypeAliasDeclaration,
]);

function findExpressionHolder(
  parent: TSESTree.Node | undefined,
): TSESTree.Node | undefined {
  if (parent === undefined || memberTypes.has(parent.type)) {
    return parent;
  }

  if (parent.type === AST_NODE_TYPES.TSTypeAnnotation) {
    return parent.parent.type === AST_NODE_TYPES.TSPropertySignature
      ? parent.parent
      : undefined;
  }

  if (parent.type === AST_NODE_TYPES.VariableDeclarator) {
    return parent.parent.declarations.length === 1 ? parent.parent : undefined;
  }
}

/**
 * Returns the node whose JSDoc block documents `node`, its export statement when
 * it has one; `undefined` when `node` is an expression nothing declares.
 */
export function findDocHolder(node: TSESTree.Node): TSESTree.Node | undefined {
  const holder = expressionTypes.has(node.type)
    ? findExpressionHolder(node.parent)
    : node;

  return holder?.parent?.type === AST_NODE_TYPES.ExportNamedDeclaration ||
    holder?.parent?.type === AST_NODE_TYPES.ExportDefaultDeclaration
    ? holder.parent
    : holder;
}
