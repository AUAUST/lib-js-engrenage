import type { EntryShape } from "#nexus/extensions";

/**
 * How a registered language writes comments, after the `comments` of a VS Code
 * language configuration, contributed to the `languages.comments` slot: at least
 * one of `lineComment` and `blockComment`. Engrenage writes the block markers of
 * the language's files in its line comment, else its block comment.
 *
 * @experimental
 */
export interface CommentSyntaxEntry extends EntryShape {
  /**
   * The language's name, as its batiment language extension registers it.
   */
  readonly name: string;
  /**
   * The text opening a comment that runs to the end of its line.
   */
  readonly lineComment?: string;
  /**
   * The texts opening and closing a comment.
   */
  readonly blockComment?: readonly [open: string, close: string];
  /**
   * The text separating a synced block's content from its markers; a blank
   * line when unset.
   */
  readonly padding?: string;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "languages.comments": CommentSyntaxEntry;
    }
  }
}
