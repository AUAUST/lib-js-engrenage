import type { TextWord } from "#metalbrain/records/matching/types/TextWord.ts";

export interface PreparedText {
  readonly source: string;
  readonly text: string;
  readonly words: readonly TextWord[];
}
