import type { Files } from "#types/Files.ts";

/**
 * The changes a gate step runs on.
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
