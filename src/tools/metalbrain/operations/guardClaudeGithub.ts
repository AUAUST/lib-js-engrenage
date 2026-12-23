import { object, string } from "valibot";

import { checkGithubCommand } from "#metalbrain/planning";
import {
  findWordCapVerdict,
  resolveHookDirectory,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import { loadValidatedConfig } from "#project/config";
import { createCitationPolicy } from "#tools/metalbrain/adapters/createCitationPolicy.ts";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";
import { measureGithubCommand } from "#tools/metalbrain/operations/measureGithubCommand.ts";

const payloadSchema = object({
  cwd: string(),
  tool_input: object({
    command: string(),
  }),
});

/**
 * PreToolUse on a Bash command naming `gh` and issues: denies it for what
 * the issue gate of `tools/github` finds, else judges the written text
 * against the word caps.
 */
export async function guardClaudeGithub(
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_input: { command },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const config = await loadValidatedConfig(resolveHookDirectory(cwd));

  const host = await loadPlanningHost(config);

  const reason = await checkGithubCommand(
    host,
    command,
    cwd,
    createCitationPolicy(config),
  );

  if (reason !== undefined) {
    return {
      decision: "deny",
      reason,
    };
  }

  const { wordCaps } = host;

  return findWordCapVerdict(
    await measureGithubCommand(command, cwd, wordCaps),
    wordCaps.mode,
  );
}
