import type { agentFileParts } from "#metalbrain/commands/constants";

/**
 * A part of the agent files metalbrain's sync writes.
 */
export type AgentFilePart = (typeof agentFileParts)[number];
