import type { RunFailure } from "#nexus/cli/types/RunFailure";
import type { Reporter } from "#nexus/reports/index";

/**
 * How a program run reacts to its environment and failures.
 */
export interface RunSettings {
  /**
   * Aborts the run, as SIGHUP, SIGINT and SIGTERM do.
   */
  readonly signal?: AbortSignal;
  /**
   * Handles a failure instead of the run reporting it.
   */
  onError?(error: unknown, failure: RunFailure): Promise<void> | void;
  /**
   * Whether a failure other than a usage error reports at `debug`, with its
   * stack, when no verbosity flag is given.
   */
  resolveDebug?(reporter: Reporter): Promise<boolean>;
  /**
   * Leads the report of a failure other than a usage error.
   */
  explain?(error: unknown): string | undefined;
}
