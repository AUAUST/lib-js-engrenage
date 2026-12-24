import { looseObject, optional, string } from "valibot";

import { mainAgent } from "#metalbrain/hooks";
import {
  getAgentDefinitions,
  resolveHookDirectory,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";
import type { Directory } from "#types";

const payloadSchema = looseObject({
  session_id: string(),
  agent_id: optional(string()),
  agent_type: optional(string()),
  cwd: string(),
});

async function isGatedAgent(
  host: ClaudeHost,
  directory: Directory,
  name: string,
): Promise<boolean> {
  const project = await host.loadProject(directory);

  const definitions = getAgentDefinitions(await project.loadInstructions());

  return definitions.some(({ entry }) => {
    return entry.name === name && entry.gate === true;
  });
}

/**
 * Stop and SubagentStop from a gated agent's frontmatter: refuses a stop its
 * host refuses. A main session stops freely unless it runs a gated agent.
 */
export async function gateStop(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    session_id: session,
    agent_id: agent,
    agent_type: role,
    cwd,
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const directory = resolveHookDirectory(cwd);

  if (
    agent === undefined &&
    (role === undefined || !(await isGatedAgent(host, directory, role)))
  ) {
    return;
  }

  const { checkStop } = await host.loadGuards(directory);

  const reason = await checkStop?.(directory, {
    runtime: "claude",
    session,
    agent: agent ?? mainAgent,
  });

  return reason === undefined ? undefined : { decision: "deny", reason };
}
