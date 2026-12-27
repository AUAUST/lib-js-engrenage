import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { flatMap } from "@auaust/toolkit/array";

import { unwrapExport } from "#tools/eslint/defaults/utils/unwrapExport.ts";

type InlineFunction =
  | TSESTree.FunctionDeclaration
  | TSESTree.TSDeclareFunction
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression;

const functionTypes: ReadonlySet<string> = new Set([
  AST_NODE_TYPES.FunctionDeclaration,
  AST_NODE_TYPES.TSDeclareFunction,
  AST_NODE_TYPES.FunctionExpression,
  AST_NODE_TYPES.ArrowFunctionExpression,
]);

function isInlineFunction(
  node: TSESTree.Node | null | undefined,
): node is InlineFunction {
  return node != null && functionTypes.has(node.type);
}

function listTypeLiterals(
  type: TSESTree.TypeNode | undefined,
): TSESTree.TSTypeLiteral[] {
  if (type === undefined) {
    return [];
  }

  if (type.type === AST_NODE_TYPES.TSTypeLiteral) {
    return [type];
  }

  return type.type === AST_NODE_TYPES.TSUnionType ||
    type.type === AST_NODE_TYPES.TSIntersectionType
    ? flatMap(type.types, listTypeLiterals)
    : [];
}

function parameterType(
  parameter: TSESTree.Parameter,
): TSESTree.TypeNode | undefined {
  const target = parameter.type === AST_NODE_TYPES.AssignmentPattern
    ? parameter.left
    : parameter;

  return "typeAnnotation" in target
    ? target.typeAnnotation?.typeAnnotation
    : undefined;
}

function listFunctions(
  statement: TSESTree.ProgramStatement,
  name: string,
): InlineFunction[] {
  const node = unwrapExport(statement);

  if (node.type !== AST_NODE_TYPES.VariableDeclaration) {
    return isInlineFunction(node) ? [node] : [];
  }

  return flatMap(node.declarations, ({ id, init }) => {
    return id.type === AST_NODE_TYPES.Identifier &&
      id.name === name &&
      isInlineFunction(init)
      ? [init]
      : [];
  });
}

/**
 * The object type literals, alone or in a union or intersection, typing `holder`,
 * a property signature, or the parameters of its functions named `name`.
 */
export function listInlineOptions(
  holder: TSESTree.ProgramStatement | TSESTree.TSPropertySignature,
  name: string,
): TSESTree.TSTypeLiteral[] {
  if (holder.type === AST_NODE_TYPES.TSPropertySignature) {
    return listTypeLiterals(holder.typeAnnotation?.typeAnnotation);
  }

  return flatMap(listFunctions(holder, name), ({ params }) => {
    return flatMap(params, (parameter) => {
      return listTypeLiterals(parameterType(parameter));
    });
  });
}
