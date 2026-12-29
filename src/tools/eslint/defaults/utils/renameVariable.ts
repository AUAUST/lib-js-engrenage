import type { Rule, Scope, SourceCode } from "eslint";

import { at, includes, last, map } from "@auaust/toolkit/array";

import { isRenameSafe } from "#tools/eslint/defaults/utils/isRenameSafe.ts";

function findVariables(
  sourceCode: SourceCode,
  node: Scope.Variable["identifiers"][number],
) {
  const variables: Scope.Variable[] = [];

  for (
    let scope: Scope.Scope | null = sourceCode.getScope(node);
    scope !== null;
    scope = scope.upper
  ) {
    const variable = scope.set.get(node.name);

    if (variable !== undefined && includes(variable.identifiers, node)) {
      variables.push(variable);
    }
  }

  return variables;
}

function renamedText(
  sourceCode: SourceCode,
  identifier: Scope.Variable["identifiers"][number],
  from: string,
  to: string,
) {
  const ancestors = sourceCode.getAncestors(identifier);

  const parent = last(ancestors);

  const property = (
    parent?.type === "AssignmentPattern" && parent.left === identifier
  )
    ? at(ancestors, -2)
    : parent;

  if (property?.type === "Property" && property.shorthand) {
    return `${from}: ${to}`;
  }

  if (
    parent?.type === "ImportSpecifier" &&
    sourceCode.getText(parent) === from
  ) {
    return `${from} as ${to}`;
  }

  if (
    parent?.type === "ExportSpecifier" &&
    sourceCode.getText(parent) === from
  ) {
    return `${to} as ${from}`;
  }

  return to;
}

/**
 * Creates the fix renaming the variable `node` names, with every reference to
 * it, to `name`, or `null` when the rename is unsafe.
 */
export function renameVariable(
  sourceCode: SourceCode,
  node: Scope.Variable["identifiers"][number],
  name: string,
): Rule.ReportFixer | null {
  const variables = findVariables(sourceCode, node);

  if (!isRenameSafe(sourceCode, variables, name)) {
    return null;
  }

  const identifiers = new Set<Scope.Reference["identifier"]>();

  for (const variable of variables) {
    for (const identifier of variable.identifiers) {
      identifiers.add(identifier);
    }

    for (const reference of variable.references) {
      identifiers.add(reference.identifier);
    }
  }

  return (fixer) => {
    return map(identifiers, (identifier) => {
      return identifier.type === "JSXIdentifier"
        ? fixer.replaceText(identifier, name)
        : fixer.replaceText(
            identifier,
            renamedText(sourceCode, identifier, node.name, name),
          );
    });
  };
}
