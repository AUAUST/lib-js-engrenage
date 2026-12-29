import {
  isArrayBindingPattern,
  isClassDeclaration,
  isEnumDeclaration,
  isFunctionDeclaration,
  isIdentifier,
  isInterfaceDeclaration,
  isOmittedExpression,
  isTypeAliasDeclaration,
  isVariableStatement,
  type BindingName,
  type ClassDeclaration,
  type EnumDeclaration,
  type FunctionDeclaration,
  type InterfaceDeclaration,
  type Statement,
  type TypeAliasDeclaration,
} from "typescript";

import { assemble, find, flatMap, map } from "@auaust/toolkit/array";

import type { SourceDeclaration } from "#project/docs";
import type {
  LocalDeclaration,
  LocalDeclarations,
} from "#tools/typescript/types";

type NamedStatement =
  | FunctionDeclaration
  | ClassDeclaration
  | TypeAliasDeclaration
  | InterfaceDeclaration
  | EnumDeclaration;

function isNamedStatement(statement: Statement): statement is NamedStatement {
  return (
    isFunctionDeclaration(statement) ||
    isClassDeclaration(statement) ||
    isTypeAliasDeclaration(statement) ||
    isInterfaceDeclaration(statement) ||
    isEnumDeclaration(statement)
  );
}

function kindOf(statement: NamedStatement): SourceDeclaration["kind"] {
  if (isFunctionDeclaration(statement)) {
    return "function";
  }

  if (isClassDeclaration(statement)) {
    return "class";
  }

  if (isTypeAliasDeclaration(statement)) {
    return "type";
  }

  return isInterfaceDeclaration(statement) ? "interface" : "enum";
}

function bindingNames(name: BindingName): string[] {
  if (isIdentifier(name)) {
    return [name.text];
  }

  if (isArrayBindingPattern(name)) {
    return flatMap(name.elements, (element) => {
      return isOmittedExpression(element) ? [] : bindingNames(element.name);
    });
  }

  return flatMap(name.elements, (element) => bindingNames(element.name));
}

function createLocals(statement: Statement): LocalDeclaration[] {
  if (isVariableStatement(statement)) {
    const names = flatMap(
      statement.declarationList.declarations,
      ({ name }) => {
        return bindingNames(name);
      },
    );

    return map(names, (name): LocalDeclaration => {
      return {
        kind: "const",
        names: [name],
        statements: [statement],
      };
    });
  }

  if (!isNamedStatement(statement)) {
    return [];
  }

  const name = statement.name?.text;

  return [
    {
      kind: kindOf(statement),
      names: name === undefined ? [] : [name],
      statements: [statement],
    },
  ];
}

/**
 * Lists the declarations `statements` make, the overloads of a function as one,
 * found by its first statement alone.
 */
export function listLocals(
  statements: readonly Statement[],
): LocalDeclarations {
  const byName = new Map<string, LocalDeclaration[]>();
  const byStatement = new Map<Statement, LocalDeclaration[]>();

  for (const statement of statements) {
    const overloaded = isFunctionDeclaration(statement)
      ? find(byName.get(statement.name?.text ?? ""), ({ kind }) => {
          return kind === "function";
        })
      : undefined;

    if (overloaded !== undefined) {
      overloaded.statements.push(statement);

      continue;
    }

    for (const local of createLocals(statement)) {
      byStatement.set(statement, assemble(byStatement.get(statement), [local]));

      for (const name of local.names) {
        byName.set(name, assemble(byName.get(name), [local]));
      }
    }
  }

  return { byName, byStatement };
}
