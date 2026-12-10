/**
 * A file recording what a build reads or writes, written once the build
 * ends without failing.
 */
export interface BuildRecord {
  /**
   * Removes the record a previous build wrote.
   */
  removePrevious(): Promise<void>;
  /**
   * Adds files to the record.
   */
  add(files: Iterable<string>): void;
  /**
   * Marks the build failed, so `write` leaves the record unwritten.
   */
  fail(): void;
  /**
   * Writes the record, unless the build failed.
   */
  write(): Promise<void>;
}
