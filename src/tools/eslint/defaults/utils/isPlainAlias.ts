import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { some } from "@auaust/toolkit/array";

import { isNamedList } from "#tools/eslint/defaults/utils/isNamedList.ts";
import { unwrapExport } from "#tools/eslint/defaults/utils/unwrapExport.ts";
import type { TypeServices } from "#tools/eslint/defaults/types";

function isUpstreamReference(
  node: TSESTree.TypeNode,
  { program, tsNodeOf }: TypeServices,
): boolean {
  if (
    node.type !== AST_NODE_TYPES.TSTypeReference ||
    node.typeArguments !== undefined
  ) {
    return false;
  }

  const type = program.getTypeChecker().getTypeAtLocation(tsNodeOf(node));
  const symbol = type.aliasSymbol ?? type.getSymbol();

  return some(symbol?.declarations ?? [], (declaration) => {
    const file = declaration.getSourceFile();

    return (
      program.isSourceFileFromExternalLibrary(file) ||
      program.isSourceFileDefaultLibrary(file)
    );
  });
}

/**
 * Whether `statement` only names a list or a type of another package, leaving
 * nothing of its own to document.
 */
export function isPlainAlias(
  statement: TSESTree.ProgramStatement,
  types: TypeServices,
): boolean {
  const node = unwrapExport(statement);

  return (
    node.type === AST_NODE_TYPES.TSTypeAliasDeclaration &&
    node.typeParameters === undefined &&
    (isNamedList(node.typeAnnotation) ||
      isUpstreamReference(node.typeAnnotation, types))
  );
}
