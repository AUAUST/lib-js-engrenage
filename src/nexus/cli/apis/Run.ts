import type { RunSlot } from "#nexus/cli/types/RunSlot.ts";
import type { Reporter } from "#nexus/reports/index.ts";

/**
 * The program run every invocation of a chain shares: its run-wide reporter, the
 * settings consumers may change and the values its slots hold.
 */
export interface Run {
  /**
   * The run's own reporter, outside any invocation of a chain.
   */
  readonly reporter: Reporter;
  /**
   * Sets the run's verbosity to `debug` for the reports that follow, unless a
   * verbosity flag sets it.
   */
  enableDebug(): void;
  /**
   * The value `slot` holds for this run, created by its `create` on the run's
   * first read of it.
   */
  read<Value>(slot: RunSlot<Value>): Value;
}
