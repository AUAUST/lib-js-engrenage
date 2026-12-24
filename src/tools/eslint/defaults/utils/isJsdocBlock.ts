import { isJsdocComment } from "#foundation/jsdoc";
import type { SourceComment } from "#tools/eslint/defaults/types";

export function isJsdocBlock(comment: SourceComment): boolean {
  return comment.type === "Block" && isJsdocComment(`/*${comment.value}*/`);
}
