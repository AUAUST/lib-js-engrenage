/**
 * Sync target writing the Claude settings.
 */
export const claudeTarget = "claude";

// @debt re-exported only so the extension may import them under roles/extension/extension-imports
export {
  claudeAgentsDir,
  claudeFile,
  claudeSettingsFile,
  claudeSkillsDir,
} from "#metalbrain/runtimes/constants";
