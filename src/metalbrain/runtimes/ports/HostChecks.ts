import type { HostCheck } from "#metalbrain/runtimes/ports/HostCheck.ts";

/**
 * The checks metalbrain's hook events call, filled by the runtime's harness but
 * the stop gate, which the host fills. Hook commands load the checks only on
 * the events calling one, and each check loads its own code when called, so the
 * other events keep the hook's cold start.
 */
export interface HostChecks {
  /**
   * SubagentStart: marks the started subagent's run as running.
   */
  readonly startRun: HostCheck;
  /**
   * Stop and SubagentStop: records the stopped agent's run.
   */
  readonly recordRun: HostCheck;
  /**
   * PreToolUse, blocking: denies a tool call the host's guards refuse.
   */
  readonly guardToolUse: HostCheck;
  /**
   * PostToolUse: notices a shell output past the host's output limit.
   */
  readonly limitOutput: HostCheck;
  /**
   * PostToolUse on file edits: suggests the host's lint fixes for the edited file.
   */
  readonly lintEdit: HostCheck;
  /**
   * Stop, blocking: refuses a gated agent's first stop on a tree failing
   * the host's gate.
   */
  readonly gateStop: HostCheck;
}
