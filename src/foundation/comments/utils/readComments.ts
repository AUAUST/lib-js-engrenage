import { split, startsWith } from "@auaust/toolkit/string";

import type { CodeComment, CommentSyntax } from "#foundation/comments/types";

const whitespace = /\s/u;

function indexOrEnd(content: string, search: string, from: number): number {
  const index = content.indexOf(search, from);

  return index === -1 ? content.length : index;
}

// @debt reads a delimiter inside a string literal as a comment when whitespace precedes it, since no language declares its string syntax
/**
 * The comments `content` holds in the comment syntax `syntax`, in order: each
 * opening delimiter at the start of a line or after whitespace opens one, a line
 * comment running to the end of its line and a block comment to its closing
 * delimiter or the end of the content.
 */
export function readComments(
  content: string,
  { lineComment, blockComment }: CommentSyntax,
): CodeComment[] {
  const comments: CodeComment[] = [];

  let line = 1;
  let lineStart = 0;
  let index = 0;

  function push(open: string, end: number) {
    comments.push({
      line,
      column: index - lineStart + 1,
      text: content.slice(index + open.length, end),
    });
  }

  function skipBlock(next: number) {
    const skipped = content.slice(index, next);
    const breaks = split(skipped, "\n").length - 1;

    if (breaks > 0) {
      line += breaks;
      lineStart = index + skipped.lastIndexOf("\n") + 1;
    }

    index = next;
  }

  while (index < content.length) {
    const opens = index === lineStart || whitespace.test(content[index - 1]);

    if (
      opens &&
      blockComment != null &&
      startsWith(content, blockComment[0], index)
    ) {
      const [open, close] = blockComment;
      const end = indexOrEnd(content, close, index + open.length);

      push(open, end);

      skipBlock(end + close.length);
    } else if (
      opens &&
      lineComment != null &&
      startsWith(content, lineComment, index)
    ) {
      const end = indexOrEnd(content, "\n", index);

      push(lineComment, end);

      index = end;
    } else {
      if (content[index] === "\n") {
        line += 1;
        lineStart = index + 1;
      }

      index += 1;
    }
  }

  return comments;
}
