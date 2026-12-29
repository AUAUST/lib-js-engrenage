import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { filter, includes, map } from "@auaust/toolkit/array";

import { findDocHolder } from "#tools/eslint/defaults/utils/findDocHolder.ts";

type SignatureNode =
  | TSESTree.FunctionLike
  | TSESTree.TSMethodSignature
  | TSESTree.TSCallSignatureDeclaration
  | TSESTree.TSConstructSignatureDeclaration
  | TSESTree.TSFunctionType;

type GenericDeclaration =
  | TSESTree.ClassDeclaration
  | TSESTree.TSInterfaceDeclaration
  | TSESTree.TSTypeAliasDeclaration;

const signatureTypes: ReadonlySet<string> = new Set([
  AST_NODE_TYPES.FunctionDeclaration,
  AST_NODE_TYPES.TSDeclareFunction,
  AST_NODE_TYPES.FunctionExpression,
  AST_NODE_TYPES.ArrowFunctionExpression,
  AST_NODE_TYPES.TSEmptyBodyFunctionExpression,
  AST_NODE_TYPES.TSMethodSignature,
  AST_NODE_TYPES.TSCallSignatureDeclaration,
  AST_NODE_TYPES.TSConstructSignatureDeclaration,
  AST_NODE_TYPES.TSFunctionType,
]);

const genericTypes: ReadonlySet<string> = new Set([
  AST_NODE_TYPES.ClassDeclaration,
  AST_NODE_TYPES.TSInterfaceDeclaration,
  AST_NODE_TYPES.TSTypeAliasDeclaration,
]);

function isSignature(node: TSESTree.Node): node is SignatureNode {
  return signatureTypes.has(node.type);
}

function isGenericDeclaration(node: TSESTree.Node): node is GenericDeclaration {
  return genericTypes.has(node.type);
}

function readParameterName(parameter: TSESTree.Parameter): string | undefined {
  const target = parameter.type === AST_NODE_TYPES.TSParameterProperty
    ? parameter.parameter
    : parameter;

  const named = target.type === AST_NODE_TYPES.AssignmentPattern
    ? target.left
    : target.type === AST_NODE_TYPES.RestElement
      ? target.argument
      : target;

  return named.type === AST_NODE_TYPES.Identifier ? named.name : undefined;
}

function readNames(node: TSESTree.Node): {
  readonly parameters: readonly TSESTree.Parameter[];
  readonly typeParameters: readonly string[];
} {
  const typeParameters = map(
    isSignature(node) || isGenericDeclaration(node)
      ? (node.typeParameters?.params ?? [])
      : [],
    ({ name }) => name.name,
  );

  if (
    node.type === AST_NODE_TYPES.TSTypeAliasDeclaration &&
    node.typeAnnotation.type === AST_NODE_TYPES.TSFunctionType
  ) {
    const inner = readNames(node.typeAnnotation);

    return {
      parameters: inner.parameters,
      typeParameters: [...typeParameters, ...inner.typeParameters],
    };
  }

  return { parameters: isSignature(node) ? node.params : [], typeParameters };
}

export function readDocumentedSignature(node: TSESTree.Node):
  | {
      readonly holder: TSESTree.Node;
      readonly parameters: readonly string[] | undefined;
      readonly typeParameters: readonly string[];
    }
  | undefined {
  const holder = findDocHolder(node);

  if (holder === undefined) {
    return;
  }

  const { parameters, typeParameters } = readNames(node);

  const names = map(parameters, readParameterName);

  return {
    holder,
    parameters: includes(names, undefined)
      ? undefined
      : filter(names, (name) => name !== undefined),
    typeParameters,
  };
}
