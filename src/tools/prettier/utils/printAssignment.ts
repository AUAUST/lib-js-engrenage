import {
  doc,
  type AstPath,
  type Doc,
  type ParserOptions,
  type Printer,
} from "prettier";

import { isArray, isNotArray, isObject, isString } from "@auaust/toolkit";
import { put, some } from "@auaust/toolkit/array";

import { isAstNode } from "#tools/prettier/utils/isAstNode.ts";
import { printAssignmentCandidates } from "#tools/prettier/utils/printAssignmentCandidates.ts";
import type { AssignmentRight, AstNode } from "#tools/prettier/types";

type Print = Parameters<Printer<AstNode>["print"]>[2];

type DocumentStep = number | "contents";

const { label } = doc.builders;

// @debt the steps from Prettier's layout group to the right side's doc copy the shape of Prettier's internal `printAssignment`, which no API exposes
const rightSteps = new Map<string, readonly DocumentStep[]>([
  ["break-after-operator", [2, "contents", "contents", 1]],
  ["never-break-after-operator", [3]],
  ["fluid", [4, "contents"]],
  ["break-lhs", [3, "contents"]],
]);

function hasLeadingOwnLineComment(
  node: AstNode,
  options: ParserOptions<AstNode>,
): boolean {
  const { comments } = node;

  return (
    isArray(comments) &&
    some(comments, (comment) => {
      return (
        isAstNode(comment) &&
        comment.leading === true &&
        /^[^\S\n\r]*[\n\r]/u.test(
          options.originalText.slice(options.locEnd(comment)),
        )
      );
    })
  );
}

function childAt(parent: Doc | undefined, step: DocumentStep): Doc | undefined {
  if (step !== "contents") {
    return isArray(parent) ? parent[step] : undefined;
  }

  return isObject(parent) && isNotArray(parent) && "contents" in parent
    ? parent.contents
    : undefined;
}

function replaceLayout(
  target: Doc,
  rebuild: (layout: doc.builders.Group) => Doc | undefined,
): Doc | undefined {
  if (isArray(target)) {
    for (const [index, part] of target.entries()) {
      const replaced = replaceLayout(part, rebuild);

      if (replaced !== undefined) {
        return put(target, index, replaced);
      }
    }

    return;
  }

  if (isString(target) || !("contents" in target)) {
    return;
  }

  const rebuilt = target.type === "group" ? rebuild(target) : undefined;

  if (rebuilt !== undefined) {
    return rebuilt;
  }

  const contents = replaceLayout(target.contents, rebuild);

  return contents === undefined ? undefined : { ...target, contents };
}

export function printAssignment(
  path: AstPath<AstNode>,
  options: ParserOptions<AstNode>,
  print: Print,
  args: unknown,
  base: Printer<AstNode>,
): Doc {
  const marker = label("assignment-right", "");

  const captures: (AssignmentRight & { readonly layout: string })[] = [];

  const printed = base.print(
    path,
    options,
    (selector, selectorArgs) => {
      const layout = (
        isObject(selectorArgs) && "assignmentLayout" in selectorArgs
      )
        ? selectorArgs.assignmentLayout
        : undefined;

      const node = isString(selector) ? path.node[selector] : undefined;

      if (
        !isString(layout) ||
        !rightSteps.has(layout) ||
        !isAstNode(node) ||
        hasLeadingOwnLineComment(node, options)
      ) {
        return print(selector, selectorArgs);
      }

      captures.push({
        layout,
        node,
        doc: print(selector, { assignmentLayout: "break-lhs" }),
        members: node.type === "TSUnionType"
          ? print(selector, {
              assignmentLayout: "break-after-operator",
            })
          : undefined,
      });

      return marker;
    },
    args,
  );

  const [right] = captures;

  if (right === undefined) {
    return printed;
  }

  const rearranged = replaceLayout(printed, (layout) => {
    const { contents } = layout;

    const steps = rightSteps.get(right.layout) ?? [];

    const reached = steps.reduce<Doc | undefined>(childAt, contents);

    if (isNotArray(contents) || reached !== marker) {
      return;
    }

    const [leftPart, operator] = contents;

    const left = right.layout === "break-lhs"
      ? leftPart
      : childAt(leftPart, "contents");

    return left === undefined || operator === undefined
      ? undefined
      : printAssignmentCandidates(path, options, left, operator, right);
  });

  if (rearranged === undefined) {
    throw new Error(
      `Prettier's "${right.layout}" assignment layout no longer has the shape the printer plugin rearranges`,
    );
  }

  return rearranged;
}
