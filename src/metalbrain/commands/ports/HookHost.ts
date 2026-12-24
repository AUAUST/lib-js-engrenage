import type { ClaudeHost, StopGate } from "#metalbrain/claude";

/**
 * What metalbrain's hooks ask their host, apart from its commands' one as hooks
 * run on every tool call.
 */
export interface HookHost {
  /**
   * The answers to the Claude Code hook checks, loaded once a check runs.
   */
  loadClaude(): Promise<ClaudeHost>;
  /**
   * Decides whether a gated agent may stop.
   */
  readonly stopGate: StopGate;
}
