import { writeClaudeSettings } from "#metalbrain/claude";
import { claudeSettingsFile } from "#metalbrain/claude/constants";
import { loadWorkspace } from "#metalbrain/commands";
import { hookRoots } from "#metalbrain/commands/constants";
import { jsonIndentation } from "#project/format/constants";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { claudePermissions } from "#tools/metalbrain/claude/constants";
import type { LoadedConfig } from "#project/config";

/**
 * Writes engrenage's hooks, permissions, subagent cache TTL and attribution into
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
  const { resolve, context } = loaded;

  const config = {
    filesystem: context.filesystem,
    agents: await resolve("agents"),
  };

  const { claudeSettings: configured, attribution } = config.agents;

  if (
    config.agents.preferred?.includes("claude") !== true ||
    configured === false ||
    !(
      configured === true ||
      settings ||
      attribution === false ||
      (await config.filesystem.exists(claudeSettingsFile))
    )
  ) {
    return;
  }

  await writeClaudeSettings(await loadWorkspace(createProjectSource(loaded)), {
    permissions: claudePermissions,
    roots: hookRoots,
    indentation: jsonIndentation,
    subagentCacheTtl: config.agents.subagentCacheTtl,
    attribution,
  });
}
