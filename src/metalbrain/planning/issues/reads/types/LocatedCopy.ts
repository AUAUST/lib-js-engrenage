import type { CommentRead } from "#metalbrain/planning/issues/reads/types/CommentRead.ts";
import type { File } from "#types";

export interface LocatedCopy {
  readonly file: File;
  readonly bodyLine: number;
  readonly comments: readonly CommentRead[];
}
