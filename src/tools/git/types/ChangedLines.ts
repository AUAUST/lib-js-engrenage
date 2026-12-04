import type { File } from "#types/File.ts";

/**
 * The working-tree lines of `file` changed against a base; `lines` is absent
 * when git tracks no version of the file, every line being new.
 */
export interface ChangedLines {
  readonly file: File;
  readonly lines?: ReadonlySet<number>;
}
