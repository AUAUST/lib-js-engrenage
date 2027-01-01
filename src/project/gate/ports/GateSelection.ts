import type { File } from "#types";

/**
 * A file a gate step takes.
 *
 * @experimental
 */
export interface GateSelection {
  /**
   * The file as given to the step's `selects`.
   */
  readonly file: File;
  /**
   * What in the project makes the step take the file, such as `generator "icons"`
   * or `formatting`.
   */
  readonly reader: string;
}
