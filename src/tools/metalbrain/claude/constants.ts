import { metalbrainStateDirectory } from "#metalbrain/instructions/constants";
import type { File } from "#types";

/**
 * State file holding each Claude role's cap on the words it loads, which sync
 * lowers as roles shrink.
 */
export const wordCapsFile = `${metalbrainStateDirectory}/word-caps.json` satisfies File;

/**
 * Sync target writing the Claude settings and checking word caps.
 */
export const claudeTarget = "claude";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { claudeFile, claudeSettingsFile } from "#metalbrain/runtimes/constants";
