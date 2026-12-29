import type { AstPath } from "prettier";

import { isArray, isString } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";

import { isAstNode } from "#tools/prettier/utils/isAstNode.ts";
import type { AstNode } from "#tools/prettier/types";

const statementContainers = new Set([
  "BlockStatement",
  "Program",
  "StaticBlock",
  "SwitchCase",
  "TSModuleBlock",
]);

// @debt the text before the left side is read from the syntax tree, so a statement that does not start its line (`for (const … =`, a comment before it) measures candidates 2 and 4 from the wrong column
export function measureAssignmentPrefix(path: AstPath<AstNode>): number {
  const { node, parent } = path;

  if (node.type === "AssignmentExpression") {
    return parent?.type === "ExpressionStatement" &&
      isAstNode(node.left) &&
      node.left.type === "ObjectPattern"
      ? "(".length
      : 0;
  }

  if (
    node.type !== "VariableDeclarator" ||
    parent?.type !== "VariableDeclaration" ||
    !isArray(parent.declarations) ||
    parent.declarations[0] !== node ||
    !isString(parent.kind)
  ) {
    return 0;
  }

  const exported = path.grandparent?.type === "ExportNamedDeclaration";

  const container: unknown = path.getParentNode(exported ? 2 : 1);

  if (!isAstNode(container) || !statementContainers.has(container.type)) {
    return 0;
  }

  const keywords = [
    exported ? "export " : "",
    parent.declare === true ? "declare " : "",
    `${parent.kind} `,
  ];

  return join(keywords, "").length;
}
