/**
 * The span entries are kept by when they were created: at or after `since`, at
 * or before `until`, either open when absent.
 */
export interface RecordPeriod {
  readonly since?: Date | undefined;
  readonly until?: Date | undefined;
}
