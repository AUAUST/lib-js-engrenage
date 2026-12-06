import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import { frontmatter } from "micromark-extension-frontmatter";
import { gfmTable } from "micromark-extension-gfm-table";

import type { MarkdownBlock } from "#foundation/markdown/types";

/**
 * Lists the top-level blocks of `content` by source offset, in source order:
 * headings with their depth and name, paragraphs, lists, code blocks, GFM tables,
 * and any other block as `other`.
 */
export function listBlocks(content: string): readonly MarkdownBlock[] {
  return fromMarkdown(content, {
    extensions: [frontmatter(), gfmTable()],
    mdastExtensions: [frontmatterFromMarkdown(), gfmTableFromMarkdown()],
  }).children.flatMap((node): MarkdownBlock | [] => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;

    if (start === undefined || end === undefined) {
      return [];
    }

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

    return {
      kind: (
        node.type === "code" ||
        node.type === "list" ||
        node.type === "paragraph" ||
        node.type === "table"
      )
        ? node.type
        : "other",
      start,
      end,
    };
  });
}
