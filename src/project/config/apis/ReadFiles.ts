import type { File, Files } from "#types";

/**
 * The account of the files a config read from disk, by absolute path, each with
 * the modification time it had just before its first read.
 */
export interface ReadFiles {
  /**
   * The file's content, `undefined` when missing, after adding it to the account.
   */
  read(file: File): Promise<string | undefined>;
  /**
   * Adds a file already read by other means, no earlier than `since`, an epoch
   * time in milliseconds: one modified after it counts as changed.
   */
  record(file: File, since: number): Promise<void>;
  /**
   * Whether the file was read, found or missing.
   */
  has(file: File): boolean;
  /**
   * Every file read, those found missing included.
   */
  list(): Files;
  /**
   * Whether a file was modified, created or removed since its first read.
   */
  haveChanged(): Promise<boolean>;
}
