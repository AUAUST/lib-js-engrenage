import { listReferenceFiles } from "#metalbrain/instructions";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * The files the `reference` directive fills: none unless `preferred`
 * names an agent.
 */
export async function listAgentReferenceFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const { filesystem, loadAgents } = await loadSyncSource(config);

  const agents = await loadAgents();

  if (!hasPreferredAgents(agents)) {
    return [];
  }

  return listReferenceFiles({
    filesystem,
    instructionFiles: agents.instructionFiles,
  });
}
