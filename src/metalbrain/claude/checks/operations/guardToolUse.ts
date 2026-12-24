import { looseObject, optional, parse, string } from "valibot";

import {
  commandPathPrefix,
  trappedPrograms,
} from "#metalbrain/runtimes/constants";
import type { ClaudeHost } from "#metalbrain/claude/ports";
import type { BinaryTrap, HookVerdict } from "#metalbrain/runtimes";

const payloadSchema = looseObject({
  cwd: string(),
  tool_name: string(),
  tool_input: looseObject({
    command: optional(string()),
  }),
});

function holdsTrapWord(binaryTraps: readonly BinaryTrap[], command: string) {
  const words = [
    ...trappedPrograms,
    ...binaryTraps.flatMap((trap) => trap.words),
  ];

  const alternatives = words.map((word) => RegExp.escape(word)).join("|");
  const prefix = RegExp.escape(commandPathPrefix);

  return (
    new RegExp(String.raw`(?<![\w.-])(?:${alternatives})(?![\w./-])`).test(
      command,
    ) || new RegExp(`(?<![^\\s;&|()\`])${prefix}`).test(command)
  );
}

async function guardBash(
  host: ClaudeHost,
  payload: unknown,
  { cwd, command }: { readonly cwd: string; readonly command: string },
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

  const { listBinaryTraps } = await host.loadGuards(cwd);

  if (holdsTrapWord((await listBinaryTraps?.()) ?? [], command)) {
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
    cwd,
    tool_name: tool,
    tool_input: { command = "" },
  } = parse(payloadSchema, payload);

  if (tool === "Bash") {
    return guardBash(host, payload, { cwd, command });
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
