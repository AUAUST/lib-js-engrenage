import { basename } from "node:path";

import { agentRunExtensions } from "#metalbrain/runtimes/constants.ts";
import type { AgentRunState } from "#metalbrain/runtimes/types/AgentRunState.ts";

/**
 * The agent ID a stats file of `state` names, `undefined` for any other file.
 */
export function parseAgentRunFile(
  path: string,
  state: AgentRunState,
): string | undefined {
  const name = basename(path);

  const extension = agentRunExtensions[state];

  if (!name.endsWith(extension)) {
    return;
  }

  const agent = name.slice(0, -extension.length);

  return agent === "" || agent.includes(".") ? undefined : agent;
}
