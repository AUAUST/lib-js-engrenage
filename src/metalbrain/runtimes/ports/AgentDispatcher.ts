import type { AgentDispatch, AgentReport } from "#metalbrain/runtimes/types";

/**
 * Runs an agent headless through a runtime's own client, blocking until
 * the run ends.
 */
export type AgentDispatcher = (dispatch: AgentDispatch) => Promise<AgentReport>;
