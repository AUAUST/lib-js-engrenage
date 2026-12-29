import {
  canHaveModifiers,
  getModifiers,
  isExportAssignment,
  isExportDeclaration,
  isIdentifier,
  isNamedExports,
  SyntaxKind,
  type Statement,
} from "typescript";

import { isNonEmptyArray } from "@auaust/toolkit";
import { flatMap, map, some } from "@auaust/toolkit/array";

import type {
  LocalDeclaration,
  LocalDeclarations,
} from "#tools/typescript/types";

function hasModifier(statement: Statement, modifier: SyntaxKind): boolean {
  return (
    canHaveModifiers(statement) &&
    (some(getModifiers(statement), ({ kind }) => kind === modifier) ?? false)
  );
}

function isExported(statement: Statement): boolean {
  return hasModifier(statement, SyntaxKind.ExportKeyword);
}

export function listExportedLocals(
  statement: Statement,
  locals: LocalDeclarations,
): [name: string, local: LocalDeclaration][] {
  if (isExportDeclaration(statement)) {
    const { exportClause, moduleSpecifier } = statement;

    if (
      moduleSpecifier !== undefined ||
      exportClause === undefined ||
      !isNamedExports(exportClause)
    ) {
      return [];
    }

    return flatMap(exportClause.elements, ({ name, propertyName = name }) => {
      const found = locals.byName.get(propertyName.text) ?? [];

      return map(found, (local): [string, LocalDeclaration] => {
        return [name.text, local];
      });
    });
  }

  if (isExportAssignment(statement)) {
    if (statement.isExportEquals === true) {
      return [];
    }

    const { expression } = statement;

    const found = isIdentifier(expression)
      ? (locals.byName.get(expression.text) ?? [])
      : [];

    // @debt `SourceDeclaration.kind` has no member for a default-exported expression, so it is reported as `const`
    return isNonEmptyArray(found)
      ? map(found, (local): [string, LocalDeclaration] => ["default", local])
      : [
          [
            "default",
            {
              kind: "const",
              names: [],
              statements: [statement],
            },
          ],
        ];
  }

  if (!isExported(statement)) {
    return [];
  }

  const isDefault = hasModifier(statement, SyntaxKind.DefaultKeyword);

  return flatMap(locals.byStatement.get(statement) ?? [], (local) => {
    return isDefault
      ? [["default", local] as [string, LocalDeclaration]]
      : map(local.names, (name): [string, LocalDeclaration] => [name, local]);
  });
}
