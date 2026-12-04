import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment.ts";
import type { File } from "#types";

export interface CommentRead extends CachedComment {
  readonly file: File;
}
