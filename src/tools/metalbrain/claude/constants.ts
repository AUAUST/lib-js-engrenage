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

// @debt re-exported only so the extension may import them under roles/extension/extension-imports
export { claudeFile, claudeSettingsFile } from "#metalbrain/claude/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { metalbrain } from "#constants";
