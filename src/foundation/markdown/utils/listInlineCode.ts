import { filterMap } from "@auaust/toolkit/array";

import { listCodeRanges } from "#foundation/markdown/utils/listCodeRanges.ts";

const fence = /^`+/u;

const padded = /^ (?=.*[^ ]).* $/u;

/**
 * The content of each inline code span of `text`, in source order, as Markdown
 * reads it: without its backticks and the one space padding both of its ends.
 */
export function listInlineCode(text: string): readonly string[] {
  return filterMap(
    listCodeRanges(text),
    ({ kind }) => kind === "span",
    ({ start, end }) => {
      const source = text.slice(start, end);

      const width = fence.exec(source)?.[0].length ?? 0;

      const content = source.slice(width, -width).replaceAll(/\r?\n/gu, " ");

      return padded.test(content) ? content.slice(1, -1) : content;
    },
  );
}
