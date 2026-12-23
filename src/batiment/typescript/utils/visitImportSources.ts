import type { Rule } from "eslint";

import { isString } from "@auaust/toolkit";

type SourceLiteral = Extract<
  Rule.Node,
  { type: "ImportDeclaration" }
>["source"];

export function visitImportSources(
  visit: (node: Rule.Node, source: string, literal: SourceLiteral) => void,
): Rule.RuleListener {
  function check(node: Rule.Node, literal: SourceLiteral | null | undefined) {
    if (literal != null && isString(literal.value)) {
      visit(node, literal.value, literal);
    }
  }

  return {
    ImportDeclaration(node) {
      check(node, node.source);
    },
    ExportAllDeclaration(node) {
      check(node, node.source);
    },
    ExportNamedDeclaration(node) {
      check(node, node.source);
    },
    ImportExpression(node) {
      if (node.source.type === "Literal") {
        check(node, node.source);
      }
    },
  };
}
