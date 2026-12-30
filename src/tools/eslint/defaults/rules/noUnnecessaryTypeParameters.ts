import {
  isConditionalType,
  isIndexedAccessType,
  isIndexType,
  isObjectType,
  isSubstitutionType,
  isTemplateLiteralType,
  isTypeReference,
  isUnionOrIntersectionType,
} from "ts-api-utils";
import {
  isFunctionLike,
  isTypeParameterDeclaration,
  type Signature,
  type Type,
  type TypeChecker,
} from "typescript";
import type { Rule, SourceCode } from "eslint";

import { last, some } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import { findReportedNode } from "#tools/eslint/defaults/utils/findReportedNode.ts";
import { replaceRule } from "#tools/eslint/defaults/utils/replaceRule.ts";
import type { ReportDescriptor } from "#tools/eslint/defaults/types";

function findTypeParameter(
  sourceCode: SourceCode,
  descriptor: ReportDescriptor,
) {
  const node = findReportedNode(sourceCode, descriptor);

  if (node === null) {
    return;
  }

  const type: string = node.type;

  return type === "TSTypeParameter"
    ? node
    : last(sourceCode.getAncestors(node));
}

// @debt this walk mirrors the upstream rule's usage count only to look through `NoInfer`, which upstream does not unwrap; an upstream fix would let the rule ignore return-type uses without its own walk
function containsType(
  checker: TypeChecker,
  type: Type | undefined,
  target: Type,
  visited = new Set<Type>(),
): boolean {
  if (type === undefined || !addIfAbsent(visited, type)) {
    return false;
  }

  function contains(member: Type | undefined): boolean {
    return containsType(checker, member, target, visited);
  }

  function signatureContains(signature: Signature): boolean {
    return (
      some(signature.parameters, (parameter) => {
        return contains(checker.getTypeOfSymbol(parameter));
      }) || contains(signature.getReturnType())
    );
  }

  if (type === target || some(type.aliasTypeArguments, contains) === true) {
    return true;
  }

  if (isSubstitutionType(type)) {
    return contains(type.baseType);
  }

  if (isUnionOrIntersectionType(type) || isTemplateLiteralType(type)) {
    return some(type.types, contains);
  }

  if (isIndexedAccessType(type)) {
    return contains(type.objectType) || contains(type.indexType);
  }

  if (isConditionalType(type)) {
    return contains(type.checkType) || contains(type.extendsType);
  }

  if (isIndexType(type)) {
    return contains(type.type);
  }

  if (isTypeReference(type)) {
    return some(checker.getTypeArguments(type), contains);
  }

  return (
    isObjectType(type) &&
    (some(checker.getPropertiesOfType(type), (property) => {
      return contains(checker.getTypeOfSymbol(property));
    }) ||
      some(checker.getIndexInfosOfType(type), (info) => {
        return contains(info.type);
      }) ||
      some(type.getCallSignatures(), signatureContains) ||
      some(type.getConstructSignatures(), signatureContains))
  );
}

function isUsedInReturnType(
  descriptor: ReportDescriptor,
  { sourceCode }: Rule.RuleContext,
): boolean {
  const typeParameter = findTypeParameter(sourceCode, descriptor);

  const { program, esTreeNodeToTSNodeMap } = sourceCode.parserServices;

  if (
    typeParameter === undefined ||
    program == null ||
    esTreeNodeToTSNodeMap == null
  ) {
    return false;
  }

  const declaration = esTreeNodeToTSNodeMap.get(typeParameter);

  if (
    !isTypeParameterDeclaration(declaration) ||
    !isFunctionLike(declaration.parent)
  ) {
    return false;
  }

  const checker: TypeChecker = program.getTypeChecker();

  return containsType(
    checker,
    checker.getSignatureFromDeclaration(declaration.parent)?.getReturnType(),
    checker.getTypeAtLocation(declaration),
  );
}

export const noUnnecessaryTypeParameters = replaceRule(
  "@typescript-eslint/no-unnecessary-type-parameters",
  [],
  { typeAware: true, ignoreReport: isUsedInReturnType },
);
