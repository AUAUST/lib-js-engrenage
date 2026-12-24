import { object, string } from "valibot";

import {
  findShellTrap,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes";
import { findEslintFixTrap } from "#tools/metalbrain/adapters/findEslintFixTrap.ts";

const payloadSchema = object({
  tool_input: object({
    command: string(),
  }),
});

/**
 * PreToolUse on Bash: denies a command falling into a zsh or macOS shell trap,
 * running `npx`, `npm` or `eslint:fix` without files, passing `metalbrain`
 * an argument the shell expands, or signalling processes beyond one PID,
 * giving its fix.
 */
export function guardClaudeShell(payload: unknown): HookVerdict | undefined {
  const {
    tool_input: { command },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const trap = findShellTrap(command, [findEslintFixTrap]);

  return trap === undefined ? undefined : { decision: "deny", reason: trap };
}
