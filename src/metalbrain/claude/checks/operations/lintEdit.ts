import { looseObject, string } from "valibot";

import { resolveHookDirectory } from "#metalbrain/hooks";
import { validateHookPayload, type HookVerdict } from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";

const payloadSchema = looseObject({
  cwd: string(),
  tool_input: looseObject({
    file_path: string(),
  }),
});

/**
 * PostToolUse on Edit, MultiEdit and Write: shows the lint reports of the
 * edited file no fix settles.
 */
export async function lintEdit(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_input: { file_path: file },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const project = await host.loadProject(resolveHookDirectory(cwd));

  const context = await project.lintEdit(file);

  return context === undefined ? undefined : { decision: "context", context };
}
