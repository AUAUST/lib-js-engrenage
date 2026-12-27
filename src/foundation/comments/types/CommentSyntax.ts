/**
 * How a text writes comments, after the `comments` of a VS Code language
 * configuration: at least one of `lineComment` and `blockComment`.
 */
export interface CommentSyntax {
  /**
   * The text opening a comment that runs to the end of its line.
   */
  readonly lineComment?: string | undefined;
  /**
   * The texts opening and closing a comment.
   */
  readonly blockComment?: readonly [open: string, close: string] | undefined;
}
