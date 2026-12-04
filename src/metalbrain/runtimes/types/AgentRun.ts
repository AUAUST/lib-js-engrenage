import type { AgentRunThoroughness } from "#metalbrain/runtimes/types/AgentRunThoroughness.ts";
import type { AgentTask } from "#metalbrain/runtimes/types/AgentTask.ts";
import type { AgentUsage } from "#metalbrain/runtimes/types/AgentUsage.ts";

/**
 * An agent run's recorded stats, `stops` counting its stop events.
 */
export interface AgentRun extends AgentUsage, AgentTask {
  readonly runtime: string;
  readonly session: string;
  readonly agent: string;
  readonly role: string;
  readonly stops: number;
  readonly thoroughness?: AgentRunThoroughness;
}
