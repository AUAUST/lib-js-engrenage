import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import { filterMap, map, some } from "@auaust/toolkit/array";
import { split, trim } from "@auaust/toolkit/string";

import { createPaddingEdit } from "#tools/prettier/utils/createPaddingEdit.ts";
import { isMultiline } from "#tools/prettier/utils/isMultiline.ts";
import { visitNodes } from "#tools/prettier/utils/visitNodes.ts";
import type { LayoutConvention, LayoutEdit } from "#tools/prettier/types";

function hasMultilineBody(node: TSESTree.SwitchCase): boolean {
  const [first] = node.consequent;

  const body = (
    node.consequent.length === 1 &&
    first?.type === AST_NODE_TYPES.BlockStatement
  )
    ? first.body
    : node.consequent;

  const [statement, ...others] = body;

  if (statement === undefined) {
    return false;
  }

  return others.length > 0 || isMultiline(statement);
}

function isPadded(
  text: string,
  previous: TSESTree.SwitchCase,
  next: TSESTree.SwitchCase,
): boolean {
  const lines = split(text.slice(previous.range[1], next.range[0]), "\n");

  return some(lines.slice(1, -1), (line) => {
    return trim(line) === "";
  });
}

function padCases(
  program: TSESTree.Program,
  text: string,
  node: TSESTree.SwitchStatement,
): readonly LayoutEdit[] {
  const pairs = filterMap(node.cases, (previous, index) => {
    const next = node.cases[index + 1];

    if (next !== undefined && previous.consequent.length > 0) {
      return {
        previous,
        next,
      };
    }
  });

  const requiresPadding = (
    some(node.cases, hasMultilineBody) ||
    some(pairs, ({ previous, next }) => {
      return isPadded(text, previous, next);
    })
  );

  if (!requiresPadding) {
    return [];
  }

  return map(pairs, ({ previous, next }) => {
    return createPaddingEdit(program, text, previous, next);
  });
}

const paddedCases: LayoutConvention = (program, text) => {
  const edits: LayoutEdit[] = [];

  visitNodes(program, (node) => {
    if (node.type === AST_NODE_TYPES.SwitchStatement) {
      edits.push(...padCases(program, text, node));
    }
  });

  return edits;
};

export default paddedCases;
