import { normalizeText } from "#metalbrain/records/matching/utils/normalizeText.ts";
import type {
  PreparedText,
  TextWord,
} from "#metalbrain/records/matching/types";

const word = /[\p{L}\p{N}]+/gu;

/**
 * `source` with its normalized text and the words of that text, each a run of
 * letters and digits with its position.
 */
export function prepareText(source: string): PreparedText {
  const text = normalizeText(source);

  const words: TextWord[] = [];

  for (const match of text.matchAll(word)) {
    const [value] = match;

    words.push({
      value,
      start: match.index,
      end: match.index + value.length,
    });
  }

  return {
    source,
    text,
    words,
  };
}
