import { writeAgentFiles } from "#metalbrain/commands";
import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Writes the rules and directory descriptions `agents.rules` generators return,
 * then syncs agent files as `syncAgentFiles` does.
 */
export async function syncAgents(config: LoadedConfig) {
  await writeAgentFiles(await loadSyncSource(config), {
    parts: ["generated-rules", "instructions"],
  });
}
