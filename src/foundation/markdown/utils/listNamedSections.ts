import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { frontmatter } from "micromark-extension-frontmatter";

import type { NamedSection } from "#foundation/markdown/types";

type MarkdownNode = ReturnType<typeof fromMarkdown>["children"][number];

const closingPunctuation = /[.:]$/u;

/**
 * The top-level headings and the list items opening with bold text, each with
 * the range it holds, named without a closing period or colon.
 */
export function listNamedSections(content: string): readonly NamedSection[] {
  const { children } = fromMarkdown(content, {
    extensions: [frontmatter()],
    mdastExtensions: [frontmatterFromMarkdown()],
  });

  const sections: NamedSection[] = [];

  function add(
    named: Extract<MarkdownNode, { type: "heading" | "strong" }>,
    start: number | undefined,
    end: number | undefined,
  ) {
    const from = named.children.at(0)?.position?.start.offset;
    const to = named.children.at(-1)?.position?.end.offset;

    if (
      start === undefined ||
      end === undefined ||
      from === undefined ||
      to === undefined
    ) {
      return;
    }

    const name = content.slice(from, to).trim().replace(closingPunctuation, "");

    if (name !== "") {
      sections.push({
        name,
        start,
        end,
      });
    }
  }

  function visitItems(node: MarkdownNode) {
    if (node.type === "listItem") {
      const [first] = node.children;

      const lead = first?.type === "paragraph"
        ? first.children.at(0)
        : undefined;

      if (lead?.type === "strong") {
        add(lead, node.position?.start.offset, node.position?.end.offset);
      }
    }

    if ("children" in node) {
      for (const child of node.children) {
        visitItems(child);
      }
    }
  }

  for (const [index, node] of children.entries()) {
    if (node.type !== "heading") {
      visitItems(node);

      continue;
    }

    const next = children.slice(index + 1).find((candidate) => {
      return candidate.type === "heading" && candidate.depth <= node.depth;
    });

    add(
      node,
      node.position?.start.offset,
      next?.position?.start.offset ?? content.length,
    );
  }

  return sections;
}
