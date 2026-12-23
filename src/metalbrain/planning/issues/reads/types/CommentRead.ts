import type { CachedComment } from "#metalbrain/planning/issues/reads/types/CachedComment.ts";
import type { File } from "#types";

export interface CommentRead extends CachedComment {
  readonly file: File;
}
