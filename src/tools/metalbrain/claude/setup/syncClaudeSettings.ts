import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Writes metalbrain's hooks, permissions, subagent cache TTL and attribution into
 * `.claude/settings.json`, keeping the entries it does not own. Does nothing
 * unless `claude` is a preferred agent and `agents.claudeSettings` is not `false`;
 * with the option unset, it writes only when the file exists, `settings` is set
 * or attribution is disabled.
 */
export async function syncClaudeSettings(
  loaded: LoadedConfig,
  {
    settings = false,
  }: {
    /**
     * Creates `.claude/settings.json` when it is missing.
     */
    settings?: boolean;
  } = {},
) {
  const {
    writeAgentFiles,
  } = await loadMetalbrain(loaded.context.root, "commands");

  await writeAgentFiles(await loadSyncSource(loaded), {
    parts: ["settings"],
    settings,
  });
}
