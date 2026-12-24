import { checkClaudeSettings } from "#metalbrain/claude/adapters/checkClaudeSettings.ts";
import { claudeFrontmatter } from "#metalbrain/claude/adapters/claudeFrontmatter.ts";
import { dispatchClaudeAgent } from "#metalbrain/claude/adapters/dispatchClaudeAgent.ts";
import { listClaudeFiles } from "#metalbrain/claude/adapters/listClaudeFiles.ts";
import { claudeRuntime } from "#metalbrain/claude/constants";
import type { AgentRuntime } from "#metalbrain/runtimes";

function toLoader<Part>(part: Part) {
  return {
    load(): Promise<Part> {
      return Promise.resolve(part);
    },
  };
}

/**
 * The `claude` runtime with every part metalbrain implements for it.
 */
export const claudeAgentRuntime: AgentRuntime = {
  ...claudeRuntime,
  frontmatter: toLoader(claudeFrontmatter),
  files: toLoader(listClaudeFiles),
  settings: toLoader(checkClaudeSettings),
  dispatcher: toLoader(dispatchClaudeAgent),
};
