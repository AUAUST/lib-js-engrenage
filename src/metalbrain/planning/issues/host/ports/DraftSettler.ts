import type { File } from "#types";

/**
 * How a host formats and settles what planning writes to the workspace's
 * filesystem.
 */
export interface DraftSettler {
  /**
   * `content` formatted as the file at `path` is; `undefined` when the host
   * formats nothing.
   */
  formatContent(content: string, path: File): Promise<string | undefined>;
  /**
   * Formats the files written since the last settling.
   */
  formatWrites(): Promise<void>;
  /**
   * Makes the writes and removals so far lasting, so a later failure keeps them.
   */
  settle(): Promise<void>;
}
