import type { Run } from "#nexus/cli/apis/Run.ts";
import type { Reporter } from "#nexus/reports/index.ts";

/**
 * What a command's action reads of the run it executes in: the signal aborting
 * it, the reporter printing its output and the run it belongs to.
 */
export interface RunContext {
  readonly signal: AbortSignal;
  readonly reporter: Reporter;
  readonly run: Run;
}
