import { join } from "node:path";

import { object, string } from "valibot";

import {
  resolveHookDirectory,
  resolveMainWorktree,
  statsDirectory,
} from "#metalbrain/hooks";
import {
  checkAgentResume,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";

const payloadSchema = object({
  cwd: string(),
  session_id: string(),
  tool_input: object({
    to: string(),
  }),
});

/**
 * PreToolUse on SendMessage: denies resuming a subagent past its
 * thoroughness ceiling.
 */
export async function guardResume(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    session_id: session,
    tool_input: { to: recipient },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const project = await host.loadProject(
    await resolveMainWorktree(resolveHookDirectory(cwd)),
  );

  const reason = await checkAgentResume(
    {
      directory: join(project.root, statsDirectory, session),
      instructions: await project.loadInstructions(),
    },
    recipient,
  );

  return reason === undefined ? undefined : { decision: "deny", reason };
}
