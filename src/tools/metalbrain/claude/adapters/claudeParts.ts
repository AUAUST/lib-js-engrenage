import {
  checkClaudeSettings,
  claudeFrontmatter,
  dispatchClaudeAgent,
  listClaudeFiles,
} from "#metalbrain/claude";

// @debt gathers another domain's adapters only so the extension may load them under roles/extension/extension-imports
/**
 * The parts of the `claude` runtime its registration loads on demand.
 */
export const claudeParts = {
  frontmatter: claudeFrontmatter,
  files: listClaudeFiles,
  settings: checkClaudeSettings,
  dispatcher: dispatchClaudeAgent,
} as const;
