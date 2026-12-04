import type { AgentTokens } from "#metalbrain/runtimes/types/AgentTokens.ts";

/**
 * An agent run's calls and tokens on one model at one price tier.
 */
export interface AgentModelUsage {
  readonly model: string;
  readonly tier: string;
  readonly calls: number;
  readonly tokens: AgentTokens;
}
