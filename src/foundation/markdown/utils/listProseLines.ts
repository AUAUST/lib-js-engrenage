import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import { frontmatter } from "micromark-extension-frontmatter";
import { gfmTable } from "micromark-extension-gfm-table";

import type { ProseLine } from "#foundation/markdown/types/ProseLine.ts";

type MarkdownNode = ReturnType<typeof fromMarkdown>["children"][number];

const codeSpan = "``";

/**
 * Lists the text of the headings, paragraphs and table cells of `content`
 * per source line: code spans read as empty spans, blocks sharing a line
 * join with a space.
 */
export function listProseLines(content: string): readonly ProseLine[] {
  const lines = new Map<number, string>();

  let block: MarkdownNode | undefined;

  const owners = new Map<number, MarkdownNode>();

  function append(line: number, text: string) {
    const current = lines.get(line);

    const separator = current !== undefined && owners.get(line) !== block
      ? " "
      : "";

    lines.set(line, `${current ?? ""}${separator}${text}`);

    if (block !== undefined) {
      owners.set(line, block);
    }
  }

  function visit(node: MarkdownNode) {
    const line = node.position?.start.line;

    if (line === undefined) {
      return;
    }

    if (node.type === "text") {
      for (const [index, part] of node.value.split("\n").entries()) {
        append(line + index, part);
      }

      return;
    }

    if (node.type === "inlineCode") {
      return void append(line, codeSpan);
    }

    if (
      node.type === "paragraph" ||
      node.type === "heading" ||
      node.type === "tableCell"
    ) {
      block = node;
    }

    if ("children" in node) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  for (const node of fromMarkdown(content, {
    extensions: [frontmatter(), gfmTable()],
    mdastExtensions: [frontmatterFromMarkdown(), gfmTableFromMarkdown()],
  }).children) {
    visit(node);
  }

  return [...lines]
    .map(([line, text]) => {
      return { line, text: text.trim() };
    })
    .filter(({ text }) => {
      return text !== "";
    })
    .toSorted((a, b) => {
      return a.line - b.line;
    });
}
