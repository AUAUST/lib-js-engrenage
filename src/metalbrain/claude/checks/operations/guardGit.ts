import { object, string } from "valibot";

import { ShellSyntaxError } from "#foundation/shell";
import { validateHookPayload, type HookVerdict } from "#metalbrain/runtimes";
import type { ClaudeHost, HookGuards } from "#metalbrain/claude/ports";

const payloadSchema = object({
  cwd: string(),
  tool_input: object({
    command: string(),
  }),
});

async function findDenial(
  { findGateBypass }: HookGuards,
  command: string,
): Promise<string | undefined> {
  let bypass;

  try {
    bypass = await findGateBypass?.(command);
  } catch (error) {
    if (!(error instanceof ShellSyntaxError)) {
      throw error;
    }

    return `the command is not valid shell: ${error.message}`;
  }

  if (bypass !== undefined) {
    return `agent commits go through the gate; fix what it reports instead of skipping it (${bypass})`;
  }
}

/**
 * PreToolUse on Bash: denies a command that is not valid shell or bypasses
 * the commit gate.
 */
export async function guardGit(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_input: { command },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const reason = await findDenial(await host.loadGuards(cwd), command);

  return reason === undefined ? undefined : { decision: "deny", reason };
}
