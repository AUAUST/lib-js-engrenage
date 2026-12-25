import { checkAgentFiles, type AgentFileCheck } from "#metalbrain/commands";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";
import type { Directory } from "#types";

/**
 * Runs metalbrain's `check` on the agent files of the project its own config
 * at `root` states.
 *
 * @throws {Error} The check found a violation.
 */
export async function checkOwnProject(
  root: Directory,
  check: AgentFileCheck,
): Promise<void> {
  const [failure] = await checkAgentFiles(await loadOwnSource(root), {
    checks: [check],
    reports: [],
  });

  if (failure !== undefined) {
    throw failure.error;
  }
}
