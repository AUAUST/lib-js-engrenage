import type { Files } from "#types";

/**
 * The changes a gate step runs on: those to the files it reads, never none,
 * though either list may be empty.
 *
 * @experimental
 */
export interface GateChanges {
  /**
   * The files the changes add, modify or rename to.
   */
  readonly files: Files;
  /**
   * The files the changes delete or rename away.
   */
  readonly removed: Files;
}
