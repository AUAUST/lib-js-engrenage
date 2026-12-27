import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { frontmatter } from "micromark-extension-frontmatter";

import { flatMap, map, last as toolkitLast } from "@auaust/toolkit/array";
import { endsWith, trim } from "@auaust/toolkit/string";

import type { MarkdownSection } from "#foundation/markdown/types";

function trimLineEnding(source: string) {
  if (endsWith(source, "\r\n")) {
    return source.slice(0, -2);
  }

  return endsWith(source, "\n") ? source.slice(0, -1) : source;
}

/**
 * Splits `content` at its top-level ATX headings of `depth`, the first section
 * holding what precedes them, each section sliced verbatim from the source.
 */
export function splitSections(
  content: string,
  depth: number,
): readonly MarkdownSection[] {
  const headings = flatMap(
    fromMarkdown(content, {
      extensions: [frontmatter()],
      mdastExtensions: [frontmatterFromMarkdown()],
    }).children,
    (node) => {
      const start = node.position?.start.offset;

      if (
        node.type !== "heading" ||
        node.depth !== depth ||
        start === undefined ||
        content[start] !== "#"
      ) {
        return [];
      }

      const [first] = node.children;
      const last = toolkitLast(node.children);

      const name = trim(
        content.slice(
          first?.position?.start.offset ?? 0,
          last?.position?.end.offset ?? 0,
        ),
      );

      return { name, start };
    },
  );

  const bounds = [{ name: undefined, start: 0 }, ...headings];

  return map(bounds, ({ name, start }, index) => {
    const next = bounds[index + 1]?.start;

    return {
      name,
      start,
      source: next === undefined
        ? content.slice(start)
        : trimLineEnding(content.slice(start, next)),
    };
  });
}
