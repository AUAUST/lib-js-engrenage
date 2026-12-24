import { looseObject, optional, string } from "valibot";

import { resolveHookDirectory } from "#metalbrain/hooks";
import {
  findOutputOverrun,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";

const payloadSchema = looseObject({
  cwd: string(),
  tool_response: looseObject({
    stdout: optional(string(), ""),
    stderr: optional(string(), ""),
  }),
});

/**
 * PostToolUse on Bash: notices a shell output past `agents.outputLimit`.
 */
export async function limitOutput(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_response: { stdout, stderr },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const project = await host.loadProject(resolveHookDirectory(cwd));

  const context = findOutputOverrun(
    `${stdout}${stderr}`,
    await project.loadOutputLimit(),
  );

  return context === undefined ? undefined : { decision: "context", context };
}
