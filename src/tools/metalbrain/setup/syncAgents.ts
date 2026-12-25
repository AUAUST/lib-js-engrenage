import type { LoadedConfig } from "#project/config";

/**
 * Writes the rules and directory descriptions `agents.rules` generators return,
 * then syncs agent files as `syncAgentFiles` does.
 */
export async function syncAgents(config: LoadedConfig) {
  const {
    writeSyncedFiles,
  } = await import("#tools/metalbrain/operations/writeSyncedFiles.ts");

  await writeSyncedFiles(config, {
    parts: ["generated-rules", "instructions"],
  });
}
