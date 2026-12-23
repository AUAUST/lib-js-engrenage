import type { CommentWrite } from "#metalbrain/planning/issues/writes/types/CommentWrite.ts";

export interface CommentPost extends CommentWrite {
  readonly warnings: readonly string[];
}
