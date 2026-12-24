import { validateBashPayload } from "#metalbrain/claude/checks/operations/validateBashPayload.ts";
import { findShellTrap, type HookVerdict } from "#metalbrain/runtimes";
import type { ClaudeHost } from "#metalbrain/claude/ports";

/**
 * PreToolUse on Bash: denies a command falling into a zsh or macOS shell
 * trap, running `npx`, `npm` or a binary the host refuses so, passing
 * `metalbrain` an argument the shell expands, or signalling processes beyond
 * one PID, giving its fix.
 */
export async function guardShell(
  host: ClaudeHost,
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const { cwd, command } = validateBashPayload(payload);

  const guards = await host.loadGuards(cwd);

  const traps = (await guards.listBinaryTraps?.()) ?? [];

  const binaryTraps = await Promise.all(traps.map((trap) => trap.load()));

  const trap = findShellTrap(command, binaryTraps);

  return trap === undefined ? undefined : { decision: "deny", reason: trap };
}
