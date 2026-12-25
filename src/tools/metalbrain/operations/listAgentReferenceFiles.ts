import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * The files the `reference` directive fills: none unless `preferred`
 * names an agent.
 */
export async function listAgentReferenceFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const { root } = config.context;

  const [{ listReferenceFiles }, { hasPreferredAgents }] = await Promise.all([
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "runtimes"),
  ]);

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
