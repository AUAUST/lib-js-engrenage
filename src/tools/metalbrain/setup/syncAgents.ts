import type { LoadedConfig } from "#project/config";

/**
 * Writes the rules and directory descriptions `agents.rules` generators return,
 * then syncs agent files as `syncAgentFiles` does.
 */
export async function syncAgents(config: LoadedConfig) {
  const { writeAgentFiles } = await import("#metalbrain/commands");

  const {
    loadSyncSource,
  } = await import("#tools/metalbrain/adapters/loadSyncSource.ts");

  await writeAgentFiles(await loadSyncSource(config), {
    parts: ["generated-rules", "instructions"],
  });
}
