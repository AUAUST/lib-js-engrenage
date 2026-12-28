/**
 * Sync target writing the agent instructions.
 */
export const agentsTarget = "agents";

/**
 * Sync target running metalbrain's checks of the agent files.
 */
export const agentChecksTarget = "agent-files";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { metalbrain } from "#constants";
