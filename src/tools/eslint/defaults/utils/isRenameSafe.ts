import type { Scope, SourceCode } from "eslint";

import { last, some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

const unsafeScopeTypes = new Set(["global", "tsModule"]);

function isExportedDeclaration(
  sourceCode: SourceCode,
  definition: Scope.Definition,
) {
  const declaration = definition.parent ?? definition.node;

  return startsWith(last(sourceCode.getAncestors(declaration))?.type, "Export");
}

function declaresName(scope: Scope.Scope, name: string): boolean {
  return (
    scope.set.has(name) ||
    some(scope.childScopes, (child) => {
      return declaresName(child, name);
    })
  );
}

/**
 * Whether `variables`, each a declaration of one binding, can take `name` without
 * leaving the module's scopes or meeting another binding of that name.
 */
export function isRenameSafe(
  sourceCode: SourceCode,
  variables: readonly Scope.Variable[],
  name: string,
): boolean {
  return (
    variables.length > 0 &&
    !some(variables, ({ scope, defs }) => {
      return (
        unsafeScopeTypes.has(scope.type) ||
        some(defs, (definition) => {
          return isExportedDeclaration(sourceCode, definition);
        }) ||
        declaresName(scope, name) ||
        some(scope.through, (reference) => {
          return reference.identifier.name === name;
        })
      );
    })
  );
}
