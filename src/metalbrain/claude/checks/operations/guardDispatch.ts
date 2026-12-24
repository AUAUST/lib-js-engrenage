import { normalize } from "node:path";

import { object, optional, string } from "valibot";

import { resolveHookDirectory } from "#metalbrain/hooks";
import { reportsDirectory } from "#metalbrain/instructions/constants";
import { checkAgentDispatch } from "#metalbrain/planning";
import {
  readBriefLines,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";

const payloadSchema = object({
  cwd: string(),
  tool_input: object({
    subagent_type: optional(string()),
    prompt: optional(string(), ""),
    isolation: optional(string()),
  }),
});

function checkIsolatedReport(brief: string): string | undefined {
  const unshared = readBriefLines(brief, "Report").find((path) => {
    return !normalize(path).startsWith(reportsDirectory);
  });

  return unshared === undefined
    ? undefined
    : `write the line \`Report: ${unshared}\` as \`Report: ${reportsDirectory}<name>.md\`, relative: an agent in a worktree writes only there, and its reports under \`${reportsDirectory}\` are copied to the same path here`;
}

/**
 * PreToolUse on Agent and Task: denies a dispatch whose brief or issue is not
 * ready for its agent, or whose worktree agent could not share its report.
 */
export async function guardDispatch(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_input: { subagent_type: agent = "", prompt, isolation },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const unshared = isolation === "worktree"
    ? checkIsolatedReport(prompt)
    : undefined;

  if (unshared !== undefined) {
    return { decision: "deny", reason: unshared };
  }

  const project = await host.loadProject(resolveHookDirectory(cwd));

  const reason = await checkAgentDispatch(project, agent, prompt);

  return reason === undefined ? undefined : { decision: "deny", reason };
}
