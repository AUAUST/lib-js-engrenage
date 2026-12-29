import type { TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

import { filter, map, some } from "@auaust/toolkit/array";

import { readMemberName } from "#tools/eslint/defaults/utils/readMemberName.ts";
import type { TypeServices } from "#tools/eslint/defaults/types";

function implementsDocumented(
  declaration: TSESTree.TSInterfaceDeclaration,
  name: string,
  { program, tsNodeOf }: TypeServices,
): boolean {
  const checker = program.getTypeChecker();

  const type = checker.getTypeAtLocation(tsNodeOf(declaration));

  if (!type.isClassOrInterface()) {
    return false;
  }

  return some(checker.getBaseTypes(type), (base) => {
    const property = checker.getPropertyOfType(base, name);

    return (
      property !== undefined &&
      property.getDocumentationComment(checker).length > 0
    );
  });
}

/**
 * Lists the members of `declaration` documented neither there nor on the
 * interface they implement.
 */
export function listUndocumentedMembers(
  declaration: TSESTree.TSInterfaceDeclaration,
  {
    isDocumented,
    types,
    sourceCode,
  }: {
    isDocumented(node: TSESTree.Node): boolean;
    types: TypeServices;
    sourceCode: SourceCode;
  },
): { node: TSESTree.TypeElement; name: string }[] {
  const members = map(declaration.body.body, (node) => {
    return { node, name: readMemberName(sourceCode, node) };
  });

  return filter(members, ({ node, name }) => {
    return (
      !isDocumented(node) && !implementsDocumented(declaration, name, types)
    );
  });
}
