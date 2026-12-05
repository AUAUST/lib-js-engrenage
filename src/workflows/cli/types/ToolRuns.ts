/**
 * Several runs of a tool command's binary, each with its own arguments, run
 * concurrently unless `sequential`; the command fails when any run fails.
 */
export interface ToolRuns {
  readonly runs: readonly (readonly string[])[];
  /**
   * Starts each run once the one before it exits, for runs whose resources
   * must not add up.
   */
  readonly sequential?: boolean;
}
