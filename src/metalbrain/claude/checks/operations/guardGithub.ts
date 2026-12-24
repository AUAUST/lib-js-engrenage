import { object, string } from "valibot";

import { resolveHookDirectory } from "#metalbrain/hooks";
import { checkGithubCommand, measureGithubCommand } from "#metalbrain/planning";
import {
  findWordCapVerdict,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";

const payloadSchema = object({
  cwd: string(),
  tool_input: object({
    command: string(),
  }),
});

/**
 * PreToolUse on a Bash command naming `gh` and issues: denies it for what
 * planning's issue gate finds, else judges the written text against the word caps.
 */
export async function guardGithub(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_input: { command },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const project = await host.loadProject(resolveHookDirectory(cwd));

  const planning = await project.loadPlanning();

  const reason = await checkGithubCommand(
    planning,
    command,
    cwd,
    await project.loadCitations(),
  );

  if (reason !== undefined) {
    return {
      decision: "deny",
      reason,
    };
  }

  const { wordCaps } = planning;

  return findWordCapVerdict(
    await measureGithubCommand(command, cwd, wordCaps),
    wordCaps.mode,
  );
}
