import type { Reporter } from "#nexus/reports/index";

/**
 * What a command's action reads of the run it executes in: the signal aborting
 * it and the reporter printing its output.
 */
export interface RunContext {
  readonly signal: AbortSignal;
  readonly reporter: Reporter;
}
