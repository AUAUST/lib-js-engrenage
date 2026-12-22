import type { BlockSyntax } from "#foundation/blocks";
import type { CommentSyntaxEntry } from "#project/languages";

/**
 * The block markers a language's comment syntax writes: its line comment, else
 * its block comment, each set apart from the directive by a space.
 *
 * @throws When the syntax declares neither comment.
 */
export function toBlockSyntax({
  name,
  lineComment,
  blockComment,
  padding = "\n\n",
}: CommentSyntaxEntry): BlockSyntax {
  if (lineComment != null) {
    return {
      open: `${lineComment} `,
      close: "",
      padding,
    };
  }

  if (blockComment != null) {
    const [open, close] = blockComment;

    return {
      open: `${open} `,
      close: ` ${close}`,
      padding,
    };
  }

  throw new Error(
    `The comment syntax of ${name} declares neither a line nor a block comment`,
  );
}
