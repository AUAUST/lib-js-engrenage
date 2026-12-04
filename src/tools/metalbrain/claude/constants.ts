import { stateDirectory } from "#project/config/constants.ts";
import type { File } from "#types/File.ts";

/**
 * State file holding each Claude role's cap on the words it loads, which sync
 * lowers as roles shrink.
 */
export const wordCapsFile = `${stateDirectory}/word-caps.json` satisfies File;

/**
 * Path the word caps had before; sync moves a file found there to `wordCapsFile`.
 */
export const formerWordCapsFile = `${stateDirectory}/word-budgets.json` satisfies File;

/**
 * Sync target writing the Claude settings and checking word caps.
 */
export const claudeTarget = "claude";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export {
  claudeFile,
  claudeSettingsFile,
} from "#metalbrain/runtimes/constants.ts";
