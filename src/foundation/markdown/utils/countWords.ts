import { listCodeRanges } from "#foundation/markdown/utils/listCodeRanges.ts";

const linkTargetPattern = /\]\([^)]*\)/g;

/**
 * Returns the prose of `text`, each code block and code span replaced by a space
 * so the words around it stay apart.
 */
function stripCode(text: string): string {
  let result = "";
  let last = 0;

  for (const { start, end } of listCodeRanges(text)) {
    result += `${text.slice(last, start)} `;

    last = end;
  }

  return result + text.slice(last);
}

export function countWords(text: string): number {
  const prose = stripCode(text).replaceAll(linkTargetPattern, "]").trim();

  return prose === "" ? 0 : prose.split(/\s+/).length;
}
