import { isString } from "@auaust/toolkit";

import type { ReportField } from "#nexus/reports/types/ReportField.ts";
import type { ReportSpan } from "#nexus/reports/types/ReportSpan.ts";
import type { ReportText } from "#nexus/reports/types/ReportText.ts";
import type { TreeNode } from "#nexus/reports/types/TreeNode.ts";

function toSpans(text: ReportText): readonly ReportSpan[] {
  return isString(text) ? [text] : text;
}

function toFieldNode({ name, value, trailer }: ReportField): TreeNode {
  const closing = trailer === undefined ? [] : [" (", ...toSpans(trailer), ")"];

  if (!isString(value) && "items" in value) {
    return {
      label: [...toSpans(name), ":", ...closing],
      children: value.items.map((item) => {
        return { label: item, children: [] };
      }),
    };
  }

  return {
    label: [...toSpans(name), ": ", ...toSpans(value), ...closing],
    children: [],
  };
}

/**
 * The nodes agents and JSON read under `node`: each field but those for people
 * as a node, its text, then its children.
 *
 * @pure
 */
export function listChildNodes({
  fields = [],
  text,
  children,
}: TreeNode): TreeNode[] {
  return [
    ...fields.filter(({ audience }) => audience !== "person").map(toFieldNode),
    ...(text === undefined ? [] : [{ label: text, children: [] }]),
    ...children,
  ];
}
