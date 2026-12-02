import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment";
import type { File } from "#types/File";

export interface CommentRead extends CachedComment {
  readonly file: File;
}
