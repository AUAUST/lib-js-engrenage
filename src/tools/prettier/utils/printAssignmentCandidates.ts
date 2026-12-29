import {
  doc,
  util,
  type AstPath,
  type Doc,
  type ParserOptions,
} from "prettier";

import { isNotArray, isObject } from "@auaust/toolkit";
import { last } from "@auaust/toolkit/array";
import { max } from "@auaust/toolkit/math";
import { repeat } from "@auaust/toolkit/string";

import { isAstNode } from "#tools/prettier/utils/isAstNode.ts";
import { keepsOwnBreak } from "#tools/prettier/utils/keepsOwnBreak.ts";
import { measureAssignmentPrefix } from "#tools/prettier/utils/measureAssignmentPrefix.ts";
import { printLines } from "#tools/prettier/utils/printLines.ts";
import type { AssignmentRight, AstNode } from "#tools/prettier/types";

const {
  conditionalGroup,
  group,
  hardlineWithoutBreakParent,
  ifBreak,
  indent,
  softline,
} = doc.builders;

const leftKeys = new Map([
  ["VariableDeclarator", "id"],
  ["AssignmentExpression", "left"],
]);

function measureWidth(line = ""): number {
  return util.getStringWidth(line);
}

function hasBrokenLeftForm(node: AstNode): boolean {
  const key = leftKeys.get(node.type);

  if (key === undefined) {
    return (
      node.type !== "TSTypeAliasDeclaration" && isAstNode(node.typeAnnotation)
    );
  }

  const target = node[key];

  return (
    isAstNode(target) &&
    (target.type === "ObjectPattern" ||
      target.type === "ArrayPattern" ||
      isAstNode(target.typeAnnotation))
  );
}

function breakRight(
  right: AssignmentRight,
  parenthesized: boolean,
  options: ParserOptions<AstNode>,
): Doc | undefined {
  if (printLines(right.doc, options, 0).length === 1) {
    return;
  }

  if (right.members !== undefined) {
    // @debt the members are read from the group Prettier prints a union in, since breaking that group alone needs its contents
    const members = (
      isObject(right.members) &&
      isNotArray(right.members) &&
      right.members.type === "group"
    )
      ? right.members.contents
      : right.members;

    return group(indent([softline, members]), { shouldBreak: true });
  }

  return parenthesized
    ? group(["(", indent([softline, right.doc]), softline, ")"], {
        shouldBreak: true,
      })
    : group(right.doc, { shouldBreak: true });
}

function measureLine(offset: number, lines: readonly string[]): Doc {
  return [
    repeat(" ", max(0, offset + measureWidth(lines[0]))),
    lines.length > 1 ? hardlineWithoutBreakParent : "",
  ];
}

// @debt the measure reaches `fits` only because `fits` reads an `ifBreak` on a group not printed yet as flat, which Prettier does not document
function withMeasure(candidate: Doc, measure: Doc): Doc {
  const id = Symbol("assignment");

  return [
    group("", { id, shouldBreak: true }),
    ifBreak(candidate, measure, { groupId: id }),
  ];
}

/**
 * Prints an assignment as a group of candidate layouts, the first that fits
 * winning: on one line, then breaking its left side, its right side, or both.
 */
export function printAssignmentCandidates(
  path: AstPath<AstNode>,
  options: ParserOptions<AstNode>,
  left: Doc,
  operator: Doc,
  right: AssignmentRight,
): Doc {
  const rightLines = printLines(right.doc, options, Infinity);

  const parenthesized = (
    right.members === undefined && !keepsOwnBreak(right.node, right.doc)
  );

  const broken = breakRight(right, parenthesized, options);

  const breaksBare = parenthesized && rightLines.length > 1;

  const leftLines = hasBrokenLeftForm(path.node)
    ? printLines(left, options, 0)
    : [];

  const brokenLeft = leftLines.length > 1
    ? group(left, { shouldBreak: true })
    : undefined;

  const offset = (
    measureWidth(last(leftLines)) +
    measureWidth(printLines(operator, options, Infinity)[0]) +
    " ".length -
    measureAssignmentPrefix(path)
  );

  const candidates: Doc[] = breaksBare
    ? []
    : [[left, operator, " ", right.doc]];

  if (brokenLeft !== undefined && !breaksBare) {
    candidates.push(
      withMeasure(
        [brokenLeft, operator, " ", right.doc],
        measureLine(offset, rightLines),
      ),
    );
  }

  if (broken !== undefined) {
    candidates.push([left, operator, " ", broken]);
  }

  if (brokenLeft !== undefined && broken !== undefined) {
    candidates.push(
      withMeasure(
        [brokenLeft, operator, " ", broken],
        measureLine(offset, printLines(broken, options, 0)),
      ),
    );
  }

  candidates.push([left, operator, " ", broken ?? right.doc]);

  return conditionalGroup(candidates);
}
