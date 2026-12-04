import type { Agent } from "#metalbrain/runtimes/types/Agent.ts";

/**
 * A state the agent setup check found in a preferred agent's synced files.
 */
export interface AgentCheckFinding {
  readonly agent: Agent;
  readonly status:
    | "configured"
    | "disabled"
    | "conflicting"
    | "unsupported"
    | "runtime-unverified";
  readonly message: string;
}
