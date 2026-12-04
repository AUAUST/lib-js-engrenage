import type { agentRunExtensions } from "#metalbrain/runtimes/constants.ts";

/**
 * Whether an agent run's stats are `recorded`, the run having ended, or it
 * is still `running`.
 */
export type AgentRunState = keyof typeof agentRunExtensions;
