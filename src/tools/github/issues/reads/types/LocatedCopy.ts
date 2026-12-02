import type { CommentRead } from "#tools/github/issues/reads/types/CommentRead";
import type { File } from "#types/File";

export interface LocatedCopy {
  readonly file: File;
  readonly bodyLine: number;
  readonly comments: readonly CommentRead[];
}
