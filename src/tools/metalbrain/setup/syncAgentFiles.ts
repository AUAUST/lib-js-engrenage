import {
  hasPreferredAgents,
  updateInstructionFiles,
} from "#metalbrain/runtimes";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Syncs agent files when an agent is preferred: the backlog index, attribution
 * rules, the main session's shared files, generated skill and rule files. The
 * `blocks` target fills their `@reference` blocks.
 */
export async function syncAgentFiles(config: LoadedConfig): Promise<void> {
  const inputs = await loadAgentInputs(config);

  if (hasPreferredAgents(inputs.agents)) {
    await updateInstructionFiles(inputs);
  }
}
