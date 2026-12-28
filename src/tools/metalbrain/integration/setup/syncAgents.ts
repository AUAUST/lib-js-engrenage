import type { LoadedConfig } from "#project/config";

/**
 * Writes the rules and directory descriptions the listed packages generate, then
 * syncs agent files when an agent is preferred: the backlog index, attribution
 * rules, the main session's shared files, generated skill and rule files. The
 * `blocks` target fills their `@reference` blocks.
 */
export async function syncAgents(config: LoadedConfig) {
  const {
    writeSyncedFiles,
  } = await import("#tools/metalbrain/operations/writeSyncedFiles.ts");

  await writeSyncedFiles(config, ["generated-rules", "instructions"]);
}
