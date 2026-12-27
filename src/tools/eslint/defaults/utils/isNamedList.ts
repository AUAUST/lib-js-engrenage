import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { endsWith } from "@auaust/toolkit/string";

function isNamedType(node: TSESTree.TypeNode): boolean {
  return (
    (node.type === AST_NODE_TYPES.TSTypeReference &&
      node.typeArguments === undefined) ||
    endsWith(node.type, "Keyword")
  );
}

/**
 * Whether `node` is a list, read-only or not, of a keyword or a type named
 * without type arguments.
 */
export function isNamedList(node: TSESTree.TypeNode): boolean {
  if (
    node.type === AST_NODE_TYPES.TSTypeOperator &&
    node.operator === "readonly" &&
    node.typeAnnotation !== undefined
  ) {
    return isNamedList(node.typeAnnotation);
  }

  if (node.type === AST_NODE_TYPES.TSArrayType) {
    return isNamedType(node.elementType);
  }

  return (
    node.type === AST_NODE_TYPES.TSTypeReference &&
    node.typeName.type === AST_NODE_TYPES.Identifier &&
    (node.typeName.name === "Array" ||
      node.typeName.name === "ReadonlyArray") &&
    node.typeArguments?.params.length === 1 &&
    isNamedType(node.typeArguments.params[0])
  );
}
