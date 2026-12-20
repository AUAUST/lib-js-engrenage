import { attributeAgentCommits } from "#metalbrain/runtimes/utils/attributeAgentCommits.ts";
import type { AgentCommitLister } from "#metalbrain/runtimes/ports";
import type { AgentProgress, AgentRun } from "#metalbrain/runtimes/types";

/**
 * The progress of each run of `runs` whose brief names issues, from the commits
 * `listCommits` reads.
 */
export async function readAgentProgress(
  runs: readonly AgentRun[],
  listCommits: AgentCommitLister,
): Promise<ReadonlyMap<AgentRun, AgentProgress>> {
  return attributeAgentCommits(runs, await listCommits());
}
