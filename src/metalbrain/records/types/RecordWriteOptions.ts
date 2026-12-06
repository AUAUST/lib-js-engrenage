/**
 * Options of a write that checks the written entry against its kind's schema.
 */
export interface RecordWriteOptions {
  /**
   * Most words the entry's fields but its sites and statements may hold together,
   * from the config word cap its kind names.
   */
  readonly wordCap: number;
}
