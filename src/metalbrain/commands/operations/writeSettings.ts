import { writeClaudeSettings } from "#metalbrain/claude";
import {
  claudeSettingsFile,
  settingsIndentation,
} from "#metalbrain/claude/constants";
import { hookRoots } from "#metalbrain/commands/constants";
import { loadWorkspace } from "#metalbrain/commands/operations/loadWorkspace.ts";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * Stages Claude Code's settings in `source`'s project, keeping the entries it
 * does not own. Stages nothing unless `claude` is preferred and `claudeSettings`
 * is not `false`; with the option unset, creates the file only when `create` is
 * set or attribution is disabled.
 */
export async function writeSettings(
  source: ProjectSource,
  {
    create = false,
  }: {
    /**
     * Creates the settings when they are missing.
     */
    create?: boolean;
  } = {},
): Promise<void> {
  const {
    preferred = [],
    claudeSettings,
    attribution,
    subagentCacheTtl,
  } = await source.loadAgents();

  if (!preferred.includes("claude") || claudeSettings === false) {
    return;
  }

  if (
    claudeSettings !== true &&
    !create &&
    attribution !== false &&
    !(await source.filesystem.exists(claudeSettingsFile))
  ) {
    return;
  }

  await writeClaudeSettings(await loadWorkspace(source), {
    permissions: {
      deny: (await source.host.listDeniedPermissions?.()) ?? [],
    },
    roots: hookRoots,
    indentation: settingsIndentation,
    subagentCacheTtl,
    attribution,
  });
}
