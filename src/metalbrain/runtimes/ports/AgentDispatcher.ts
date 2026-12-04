import type { AgentDispatch } from "#metalbrain/runtimes/types/AgentDispatch.ts";
import type { AgentReport } from "#metalbrain/runtimes/types/AgentReport.ts";

/**
 * Runs an agent headless through a runtime's own client, blocking until
 * the run ends.
 */
export type AgentDispatcher = (dispatch: AgentDispatch) => Promise<AgentReport>;
