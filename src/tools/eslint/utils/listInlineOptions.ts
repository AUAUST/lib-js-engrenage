import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { unwrapExport } from "#tools/eslint/utils/unwrapExport";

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
    ? type.types.flatMap(listTypeLiterals)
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

  return node.declarations.flatMap(({ id, init }) => {
    return id.type === AST_NODE_TYPES.Identifier &&
      id.name === name &&
      isInlineFunction(init)
      ? [init]
      : [];
  });
}

/**
 * The object types written inline, alone or in a union or intersection, in the
 * type of `holder`: a property signature, or a statement whose functions declared
 * under `name` take them as parameters.
 */
export function listInlineOptions(
  holder: TSESTree.ProgramStatement | TSESTree.TSPropertySignature,
  name: string,
): TSESTree.TSTypeLiteral[] {
  if (holder.type === AST_NODE_TYPES.TSPropertySignature) {
    return listTypeLiterals(holder.typeAnnotation?.typeAnnotation);
  }

  return listFunctions(holder, name).flatMap(({ params }) => {
    return params.flatMap((parameter) => {
      return listTypeLiterals(parameterType(parameter));
    });
  });
}
