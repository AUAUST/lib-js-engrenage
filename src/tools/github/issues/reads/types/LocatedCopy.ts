import type { CommentRead } from "#tools/github/issues/reads/types/CommentRead.ts";
import type { File } from "#types/File.ts";

export interface LocatedCopy {
  readonly file: File;
  readonly bodyLine: number;
  readonly comments: readonly CommentRead[];
}
