import { wordCapsFileName } from "#metalbrain/instructions/constants";
import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import type { File } from "#types";

/**
 * Sync target writing the agent instructions.
 */
export const agentsTarget = "agents";

/**
 * State file holding each role's cap on the project's own words it always loads,
 * which sync lowers as roles shrink.
 */
export const wordCapsFile = `${metalbrainStateDirectory}/${wordCapsFileName}` satisfies File;

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { metalbrain } from "#constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { recordFiles } from "#metalbrain/kinds/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { statsDirectory } from "#metalbrain/hooks/constants";
