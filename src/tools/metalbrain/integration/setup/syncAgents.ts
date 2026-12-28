import type { LoadedConfig } from "#project/config";

/**
 * Writes every agent file the installed metalbrain package syncs, when an agent
 * is preferred, but the `@reference` blocks, which the `blocks` target fills,
 * and the Claude settings, which the `claude` target writes.
 */
export async function syncAgents(config: LoadedConfig) {
  const {
    writeSyncedFiles,
  } = await import("#tools/metalbrain/operations/writeSyncedFiles.ts");

  await writeSyncedFiles(config, { except: ["references", "settings"] });
}
