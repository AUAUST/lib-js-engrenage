import { writeAgentFiles } from "#metalbrain/commands";
import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Syncs agent files when an agent is preferred: the backlog index, attribution
 * rules, the main session's shared files, generated skill and rule files. The
 * `blocks` target fills their `@reference` blocks.
 */
export async function syncAgentFiles(config: LoadedConfig): Promise<void> {
  await writeAgentFiles(await loadSyncSource(config), {
    parts: ["instructions"],
  });
}
