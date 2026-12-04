import { resolveWithin } from "#foundation/filesystem/index.ts";
import { agentRunExtensions } from "#metalbrain/runtimes/constants.ts";
import type { AgentRunState } from "#metalbrain/runtimes/types/AgentRunState.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export function resolveAgentRunFile(
  directory: Directory,
  run: { session: string; agent: string },
  state: AgentRunState,
): File {
  if (run.agent.includes(".")) {
    throw new Error(
      `Invalid agent id "${run.agent}": a dot would make its run file ambiguous with the agent's other stats files`,
    );
  }

  return resolveWithin(
    directory,
    run.session,
    `${run.agent}${agentRunExtensions[state]}`,
  );
}
