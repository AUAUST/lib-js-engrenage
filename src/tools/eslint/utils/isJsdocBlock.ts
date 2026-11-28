import { isJsdocComment } from "#foundation/jsdoc/index";
import type { SourceComment } from "#tools/eslint/types/SourceComment";

export function isJsdocBlock(comment: SourceComment): boolean {
  return comment.type === "Block" && isJsdocComment(`/*${comment.value}*/`);
}
