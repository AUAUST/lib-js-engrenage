import { object, string } from "valibot";

import { validateHookPayload } from "#metalbrain/runtimes";
import type { Directory } from "#types";

const payloadSchema = object({
  cwd: string(),
  tool_input: object({
    command: string(),
  }),
});

/**
 * The command of a PreToolUse payload on Bash, and the directory it runs in.
 *
 * @throws {Error} The payload has another shape.
 */
export function validateBashPayload(payload: unknown): {
  cwd: Directory;
  command: string;
} {
  const {
    cwd,
    tool_input: { command },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  return { cwd, command };
}
