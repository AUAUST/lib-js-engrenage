import type { AgentCommit } from "#metalbrain/runtimes/types";

/**
 * The local commits closing or advancing an issue, across the checkouts whose
 * issues agents work on.
 */
export type AgentCommitLister = () => Promise<readonly AgentCommit[]>;
