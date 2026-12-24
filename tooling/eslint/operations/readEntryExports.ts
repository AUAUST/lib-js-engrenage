import { readFileSync } from "node:fs";

import {
  createSourceFile,
  isClassDeclaration,
  isExportDeclaration,
  isFunctionDeclaration,
  isIdentifier,
  isNamedExports,
  isVariableStatement,
  ScriptTarget,
  SyntaxKind,
  type Statement,
} from "typescript";

import { memoize } from "@auaust/toolkit/function";

import type { File } from "#types";

interface ExportedName {
  name: string;
  isType: boolean;
}

interface EntryExports {
  values: ReadonlySet<string>;
  types: ReadonlySet<string>;
}

function isExported(statement: Statement) {
  return (
    (isVariableStatement(statement) ||
      isFunctionDeclaration(statement) ||
      isClassDeclaration(statement)) &&
    statement.modifiers?.some(
      ({ kind }) => kind === SyntaxKind.ExportKeyword,
    ) === true
  );
}

function toValue(name: string): ExportedName {
  return { name, isType: false };
}

function namesOf(statement: Statement): ExportedName[] {
  if (isExportDeclaration(statement)) {
    const { exportClause, isTypeOnly } = statement;

    return exportClause === undefined || !isNamedExports(exportClause)
      ? []
      : exportClause.elements.map((element) => {
          return {
            name: element.name.text,
            isType: isTypeOnly || element.isTypeOnly,
          };
        });
  }

  if (!isExported(statement)) {
    return [];
  }

  if (isVariableStatement(statement)) {
    return statement.declarationList.declarations.flatMap(({ name }) => {
      return isIdentifier(name) ? [toValue(name.text)] : [];
    });
  }

  return isFunctionDeclaration(statement) || isClassDeclaration(statement)
    ? [toValue(statement.name?.text ?? "")]
    : [];
}

// @debt memoized for the process, not the lint run: a long-lived ESLint (an editor server) keeps an entry's first reading after it changes
export const readEntryExports = memoize(
  (entry: File): EntryExports | undefined => {
    let text: string;

    try {
      text = readFileSync(entry, "utf-8");
    } catch {
      return;
    }

    const names = createSourceFile(
      entry,
      text,
      ScriptTarget.Latest,
    ).statements.flatMap(namesOf);

    function pick(isType: boolean) {
      return new Set(
        names
          .filter((exported) => exported.isType === isType)
          .map(({ name }) => name),
      );
    }

    return { values: pick(false), types: pick(true) };
  },
);
