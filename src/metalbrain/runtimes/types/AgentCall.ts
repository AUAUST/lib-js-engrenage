import type { AgentTokens } from "#metalbrain/runtimes/types/AgentTokens.ts";
import type { AgentToolResult } from "#metalbrain/runtimes/types/AgentToolResult.ts";

/**
 * One model call of an agent run, as its transcript records it, with the tool
 * results answering its tool uses.
 */
export interface AgentCall {
  readonly at?: string;
  readonly model: string;
  readonly tier: string;
  readonly tokens: AgentTokens;
  readonly context: number;
  readonly thinking: number;
  readonly results: readonly AgentToolResult[];
}
