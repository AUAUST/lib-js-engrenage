import type { AgentCacheLoss } from "#metalbrain/runtimes/types/AgentCacheLoss.ts";
import type { AgentCallGaps } from "#metalbrain/runtimes/types/AgentCallGaps.ts";
import type { AgentCompaction } from "#metalbrain/runtimes/types/AgentCompaction.ts";
import type { AgentLargestResult } from "#metalbrain/runtimes/types/AgentLargestResult.ts";
import type { AgentModelUsage } from "#metalbrain/runtimes/types/AgentModelUsage.ts";
import type { AgentResultTotals } from "#metalbrain/runtimes/types/AgentResultTotals.ts";

/**
 * What an agent run consumed, and the call patterns behind its cost, summarized
 * from its transcript.
 */
export interface AgentUsage {
  readonly started?: string;
  readonly ended?: string;
  // @debt `turns` counts API calls, not user turns, and `AgentRun.stops` counts stop events: names that mislead readers of the stats
  readonly turns: number;
  readonly tools: Readonly<Record<string, number>>;
  readonly models: readonly AgentModelUsage[];
  readonly startContext: number;
  readonly peakContext: number;
  readonly results?: Readonly<Record<string, AgentResultTotals>>;
  readonly largestResults?: readonly AgentLargestResult[];
  readonly thinking?: number;
  readonly batched?: number;
  readonly gaps?: AgentCallGaps;
  readonly ttl5m?: AgentCacheLoss;
  readonly misses?: AgentCacheLoss;
  readonly compactions?: readonly AgentCompaction[];
}
