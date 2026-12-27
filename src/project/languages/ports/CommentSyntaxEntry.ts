import type { EntryShape } from "@auaust/nexus/extensions";

import type { CommentSyntax } from "#foundation/comments";

/**
 * How a registered language writes comments, contributed to the
 * `languages.comments` slot. Engrenage writes the block markers of the language's
 * files in its line comment, else its block comment.
 *
 * @experimental
 */
export interface CommentSyntaxEntry extends EntryShape, CommentSyntax {
  /**
   * The language's name, as its batiment language extension registers it.
   */
  readonly name: string;
  /**
   * The text separating a synced block's content from its markers; a blank
   * line when unset.
   */
  readonly padding?: string | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "languages.comments": CommentSyntaxEntry;
    }
  }
}
