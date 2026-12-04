import type { AgentCall } from "#metalbrain/runtimes/types/AgentCall.ts";
import type { AgentCompaction } from "#metalbrain/runtimes/types/AgentCompaction.ts";

/**
 * An agent's transcript reduced to what its stats and task summary need.
 */
export interface AgentTranscript {
  readonly calls: readonly AgentCall[];
  readonly compactions: readonly AgentCompaction[];
  /**
   * The text of the first user message.
   */
  readonly brief?: string;
  /**
   * The text the agent ended on, when its last content is a report rather
   * than a tool call.
   */
  readonly report?: string;
  readonly started?: string;
  readonly ended?: string;
}
