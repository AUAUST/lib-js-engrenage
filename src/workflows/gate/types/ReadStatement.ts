import type { LocatedResource } from "#project/config";
import type { File } from "#types";

/**
 * What a file resource stating the steps reading it says of its files.
 */
export interface ReadStatement {
  readonly resource: LocatedResource;
  /**
   * The active steps reading the files; `undefined` when the statement names
   * steps and none is active, so that every step reads them.
   */
  readonly readers: readonly string[] | undefined;
  matches(file: File): boolean;
}
