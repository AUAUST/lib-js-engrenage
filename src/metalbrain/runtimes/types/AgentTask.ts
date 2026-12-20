import type { AgentOutcome } from "#metalbrain/runtimes/types/AgentOutcome.ts";

/**
 * What a run worked on and how it handed back, read from its brief and
 * final report.
 */
export interface AgentTask {
  /**
   * The issue of each of the brief's `Issue:` lines, as `<owner>/<repo>#<n>`.
   */
  readonly issues?: readonly string[];
  /**
   * The value of the brief's `Draft:` line.
   */
  readonly draft?: string;
  /**
   * The entry ID of each of the brief's `Backlog:` lines.
   */
  readonly backlog?: readonly string[];
  readonly outcome?: AgentOutcome;
}
