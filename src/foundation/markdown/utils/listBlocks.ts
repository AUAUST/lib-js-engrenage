import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import { frontmatter } from "micromark-extension-frontmatter";
import { gfmTable } from "micromark-extension-gfm-table";

import type { MarkdownBlock, MarkdownItem } from "#foundation/markdown/types";

type MarkdownNode = ReturnType<typeof fromMarkdown>["children"][number];

function rangeOf({ position }: MarkdownNode) {
  const start = position?.start.offset;
  const end = position?.end.offset;

  return start === undefined || end === undefined ? undefined : { start, end };
}

function listItems(nodes: readonly MarkdownNode[]): MarkdownItem[] {
  return nodes.flatMap((node): MarkdownItem | [] => {
    const range = rangeOf(node);

    if (range === undefined) {
      return [];
    }

    const nested = node.type === "listItem"
      ? node.children.flatMap((child) => {
          return child.type === "list" ? child.children : [];
        })
      : [];

    return { ...range, items: listItems(nested) };
  });
}

/**
 * Lists the top-level blocks of `content` in source order: headings with
 * their name, lists and GFM tables with their items and body rows, and any
 * unnamed kind as `other`.
 */
export function listBlocks(content: string): readonly MarkdownBlock[] {
  return fromMarkdown(content, {
    extensions: [frontmatter(), gfmTable()],
    mdastExtensions: [frontmatterFromMarkdown(), gfmTableFromMarkdown()],
  }).children.flatMap((node): MarkdownBlock | [] => {
    const range = rangeOf(node);

    if (range === undefined) {
      return [];
    }

    const { start, end } = range;

    if (node.type === "heading") {
      const name = content
        .slice(
          node.children.at(0)?.position?.start.offset ?? start,
          node.children.at(-1)?.position?.end.offset ?? start,
        )
        .trim();

      return {
        kind: "heading",
        depth: node.depth,
        name,
        start,
        end,
      };
    }

    if (node.type === "list" || node.type === "table") {
      return {
        kind: node.type,
        items: listItems(
          node.type === "table" ? node.children.slice(1) : node.children,
        ),
        start,
        end,
      };
    }

    return {
      kind: node.type === "code" || node.type === "paragraph"
        ? node.type
        : "other",
      start,
      end,
    };
  });
}
