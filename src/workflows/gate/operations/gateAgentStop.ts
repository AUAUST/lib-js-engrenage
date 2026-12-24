import { loadValidatedConfig } from "#project/config";
import { checkAgentStop } from "#workflows/gate/operations/checkAgentStop.ts";
import type { HookGuards } from "#metalbrain/claude";

/**
 * Why an agent run may not stop yet: the first stop on a tree failing the worktree
 * gate of the project holding `directory`.
 */
export const gateAgentStop: NonNullable<HookGuards["checkStop"]> = async (
  directory,
  run,
) => {
  return checkAgentStop(await loadValidatedConfig(directory), run);
};
