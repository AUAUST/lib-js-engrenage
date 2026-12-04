import type { WordCapKind } from "#metalbrain/facts/index.ts";

/**
 * A text whose word count exceeds the word cap of its `Kind`.
 */
export interface WordCapFinding<Kind extends string = WordCapKind> {
  /**
   * Names the text, such as a `## ` section heading or a record entry.
   */
  readonly subject: string;
  /**
   * The config word cap key bounding the text.
   */
  readonly kind: Kind;
  readonly words: number;
  readonly cap: number;
}
