import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment.ts";
import type { File } from "#types/File.ts";

export interface CommentRead extends CachedComment {
  readonly file: File;
}
