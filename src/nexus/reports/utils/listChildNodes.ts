import { isString } from "@auaust/toolkit";
import { assemble } from "@auaust/toolkit/array";

import type {
  ReportField,
  ReportSpan,
  ReportText,
  TreeNode,
} from "#nexus/reports/types";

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
  return assemble(
    fields
      .filter(({ audience }) => {
        return audience !== "person";
      })
      .map(toFieldNode),
    text !== undefined && [{ label: text, children: [] }],
    children,
  );
}
