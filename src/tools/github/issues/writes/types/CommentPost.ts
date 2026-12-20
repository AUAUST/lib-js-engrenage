import type { CommentWrite } from "#tools/github/issues/writes/types/CommentWrite.ts";

export interface CommentPost extends CommentWrite {
  readonly warnings: readonly string[];
}
