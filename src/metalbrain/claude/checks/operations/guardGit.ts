import { ShellSyntaxError } from "#foundation/shell";
import { validateBashPayload } from "#metalbrain/claude/checks/operations/validateBashPayload.ts";
import type { ClaudeHost, HookGuards } from "#metalbrain/claude/ports";
import type { HookVerdict } from "#metalbrain/runtimes";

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
  const { cwd, command } = validateBashPayload(payload);

  const reason = await findDenial(await host.loadGuards(cwd), command);

  return reason === undefined ? undefined : { decision: "deny", reason };
}
