import { freeze } from "@auaust/toolkit/object";

import { markdownComment } from "#foundation/markdown/constants";
import type { CommentSyntax } from "#foundation/comments/types";

/**
 * The comment syntax of each generic language, by the language's name.
 */
export const genericCommentSyntaxes = freeze({
  css: freeze({
    blockComment: freeze(["/*", "*/"] as const),
  } as const),
  markdown: freeze({
    blockComment: markdownComment,
  } as const),
  yaml: freeze({
    lineComment: "#",
  } as const),
  python: freeze({
    lineComment: "#",
  } as const),
  liquid: freeze({
    blockComment: freeze(["{% comment %}", "{% endcomment %}"] as const),
  } as const),
} as const) satisfies Readonly<Record<string, CommentSyntax>>;
