import { object, string } from "valibot";

import {
  findWordCapVerdict,
  resolveHookDirectory,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import { loadValidatedConfig } from "#project/config";
import { checkGithubCommand } from "#tools/github";
import { createCitationPolicy } from "#tools/metalbrain/adapters/createCitationPolicy.ts";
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

  const {
    repositories,
    contract: contractNames,
  } = await config.resolve("github");

  const reason = await checkGithubCommand(
    command,
    cwd,
    repositories,
    contractNames,
    createCitationPolicy(config),
  );

  if (reason !== undefined) {
    return {
      decision: "deny",
      reason,
    };
  }

  const { wordCaps } = await config.resolve("agents");

  return findWordCapVerdict(
    await measureGithubCommand(command, cwd, wordCaps),
    wordCaps.mode,
  );
}
