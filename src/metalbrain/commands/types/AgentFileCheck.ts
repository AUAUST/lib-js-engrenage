import type { agentFileChecks } from "#metalbrain/commands/constants";

/**
 * A check metalbrain's sync runs on the agent files, by its name.
 */
export type AgentFileCheck = (typeof agentFileChecks)[number];
