import type { AgentModelUsage } from "#metalbrain/runtimes/types/AgentModelUsage.ts";
import type { AgentRun } from "#metalbrain/runtimes/types/AgentRun.ts";

/**
 * A run's usage counted under one group of an aggregate table.
 */
export interface AgentGroupEntry {
  readonly run: AgentRun;
  readonly group: string;
  readonly usage: readonly AgentModelUsage[];
}
