import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { frontmatter } from "micromark-extension-frontmatter";

import { memoize } from "@auaust/toolkit/function";

import type { MarkdownFrontmatter } from "#foundation/markdown/types/MarkdownFrontmatter.ts";

const fence = "---";

function skipLineEnding(content: string, offset: number) {
  if (content.startsWith("\r\n", offset)) {
    return offset + 2;
  }

  return content.startsWith("\n", offset) ? offset + 1 : offset;
}

function parseFrontmatter(content: string): MarkdownFrontmatter {
  const [first] = fromMarkdown(content, {
    extensions: [frontmatter()],
    mdastExtensions: [frontmatterFromMarkdown()],
  }).children;

  const end = first?.position?.end.offset;

  if (first === undefined || end === undefined) {
    return { kind: "none", body: content };
  }

  if (first.type === "yaml") {
    const source = content.slice(0, skipLineEnding(content, end));

    return {
      kind: "closed",
      source,
      yaml: first.value,
      body: content.slice(source.length),
    };
  }

  const opensFence = (
    first.type === "thematicBreak" &&
    first.position?.start.offset === 0 &&
    content.slice(0, end).trimEnd() === fence
  );

  return { kind: opensFence ? "unclosed" : "none", body: content };
}

export const splitFrontmatter = memoize(parseFrontmatter);
