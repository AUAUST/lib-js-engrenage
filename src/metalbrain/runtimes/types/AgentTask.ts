import type { AgentOutcome } from "#metalbrain/runtimes/types/AgentOutcome.ts";

/**
 * What a run worked on and how it handed back, read from its brief and
 * final report.
 */
export interface AgentTask {
  /**
   * The issue of the brief's first `Issue:` line, as `<owner>/<repo>#<n>`.
   */
  readonly issue?: string;
  /**
   * The issue of each further `Issue:` line, as `<owner>/<repo>#<n>`, whose
   * remainder the run carried.
   */
  readonly carried?: readonly string[];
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
