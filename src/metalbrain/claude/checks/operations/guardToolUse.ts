import { looseObject, optional, parse, string } from "valibot";

import type { ClaudeHost } from "#metalbrain/claude/ports";
import type { HookVerdict } from "#metalbrain/runtimes";

const payloadSchema = looseObject({
  tool_name: string(),
  tool_input: looseObject({
    command: optional(string()),
  }),
});

async function guardBash(
  host: ClaudeHost,
  payload: unknown,
  command: string,
): Promise<HookVerdict | undefined> {
  if (/\bgit\b/.test(command)) {
    const {
      guardGit,
    } = await import("#metalbrain/claude/checks/operations/guardGit.ts");

    const verdict = await guardGit(host, payload);

    if (verdict !== undefined) {
      return verdict;
    }
  }

  if (
    /(?:^|[\s;&|(])=|\bsed\b|\btimeout\b|\bnp[mx]\b|eslint:fix/.test(command)
  ) {
    const {
      guardShell,
    } = await import("#metalbrain/claude/checks/operations/guardShell.ts");

    const verdict = await guardShell(host, payload);

    if (verdict !== undefined) {
      return verdict;
    }
  }

  if (!/\bgh\b/.test(command) || !/issue/i.test(command)) {
    return;
  }

  const {
    guardGithub,
  } = await import("#metalbrain/claude/checks/operations/guardGithub.ts");

  return guardGithub(host, payload);
}

/**
 * PreToolUse on Bash, Agent, Task and SendMessage: runs the guards the tool
 * call needs, each loaded only when its tool or command calls it, and returns
 * the first denial or notice.
 */
export async function guardToolUse(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    tool_name: tool,
    tool_input: { command = "" },
  } = parse(payloadSchema, payload);

  if (tool === "Bash") {
    return guardBash(host, payload, command);
  }

  if (tool === "Agent" || tool === "Task") {
    const {
      guardDispatch,
    } = await import("#metalbrain/claude/checks/operations/guardDispatch.ts");

    return guardDispatch(host, payload);
  }

  if (tool !== "SendMessage") {
    return;
  }

  const {
    guardResume,
  } = await import("#metalbrain/claude/checks/operations/guardResume.ts");

  return guardResume(host, payload);
}
