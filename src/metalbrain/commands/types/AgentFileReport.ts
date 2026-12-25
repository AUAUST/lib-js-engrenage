import type { agentFileReports } from "#metalbrain/commands/constants";

/**
 * What metalbrain's sync reports without failing, by its name.
 */
export type AgentFileReport = (typeof agentFileReports)[number];
