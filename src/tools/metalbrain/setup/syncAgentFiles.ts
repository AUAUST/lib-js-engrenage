import type { LoadedConfig } from "#project/config";

/**
 * Syncs agent files when an agent is preferred: the backlog index, attribution
 * rules, the main session's shared files, generated skill and rule files. The
 * `blocks` target fills their `@reference` blocks.
 */
export async function syncAgentFiles(config: LoadedConfig): Promise<void> {
  const { loadMetalbrain } = await import("#tools/metalbrain/package");

  const {
    writeAgentFiles,
  } = await loadMetalbrain(config.context.root, "commands");

  const {
    loadSyncSource,
  } = await import("#tools/metalbrain/adapters/loadSyncSource.ts");

  await writeAgentFiles(await loadSyncSource(config), {
    parts: ["instructions"],
  });
}
