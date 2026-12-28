import type { File } from "#types";

/**
 * Sync target writing the Claude settings.
 */
export const claudeTarget = "claude";

// @debt permission entries are add-only: one sync stops producing stays in consumers' settings until sync records what it wrote (#229, #105)
/**
 * Permission rules sync adds to Claude Code's settings, keeping agents from
 * bypassing git hooks or pushing.
 */
export const claudePermissions = {
  deny: [
    "Bash(git commit --no-verify*)",
    "Bash(git commit -n*)",
    "Bash(LEFTHOOK=0 *)",
    "Bash(LEFTHOOK=false *)",
    "Bash(git config core.hooksPath*)",
    "Bash(git push*)",
  ],
} as const;

/**
 * File holding the instructions Claude Code reads first.
 */
export const claudeFile = "CLAUDE.md" satisfies File;

/**
 * File of the settings Claude Code shares across a project.
 */
export const claudeSettingsFile = ".claude/settings.json" satisfies File;

/**
 * The part of metalbrain's setup creating those settings.
 */
export const settingsPart = "claude-settings";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { metalbrain } from "#constants";
