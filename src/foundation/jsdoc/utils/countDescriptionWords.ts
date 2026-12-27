import { filter } from "@auaust/toolkit/array";
import { split, trim } from "@auaust/toolkit/string";

import { listCodeRanges } from "#foundation/markdown";

const markdownLinkPattern = /\[([^\]]*)\]\([^)]*\)/g;
const inlineLinkPattern = /\{@link(?:code|plain)?\s+[^\s|}]+(?:\s*\|\s*|\s+)?([^}]*)\}/g;
const wordPattern = /[\p{L}\p{N}]/u;

/**
 * Counts the prose words of the JSDoc `description`: a code span counts one word,
 * a link its text, or one word without text, and a code block none.
 */
export function countDescriptionWords(description: string): number {
  let prose = "";
  let last = 0;

  for (const { kind, start, end } of listCodeRanges(description)) {
    prose += description.slice(last, start) + (kind === "span" ? "code" : " ");

    last = end;
  }

  return filter(
    split(
      (prose + description.slice(last))
        .replaceAll(markdownLinkPattern, " $1 ")
        .replaceAll(inlineLinkPattern, (_match, text: string) => {
          return trim(text) === "" ? " link " : ` ${text} `;
        }),
      /\s+/,
    ),
    (token) => wordPattern.test(token),
  ).length;
}
