export {
  checkThoroughness,
  logToolCall,
  parseToolPayload,
  recordCallStart,
  toHookOutput,
} from "#metalbrain/claude/hooks";

// @barrel operations
export { readClaudeAgentMeta } from "#metalbrain/claude/operations/readClaudeAgentMeta.ts";
export { readClaudeTranscript } from "#metalbrain/claude/operations/readClaudeTranscript.ts";
export { reconcileClaudeRuns } from "#metalbrain/claude/operations/reconcileClaudeRuns.ts";
export { recordClaudeRun } from "#metalbrain/claude/operations/recordClaudeRun.ts";
export { syncHooks } from "#metalbrain/claude/operations/syncHooks.ts";
export { writeClaudeSettings } from "#metalbrain/claude/operations/writeClaudeSettings.ts";
// @end

export { declareClaudeOptions } from "#metalbrain/claude/config/declarers/declareClaudeOptions.ts";

// @barrel utils
export { createHookCommand } from "#metalbrain/claude/utils/createHookCommand.ts";
export { findCommandFamily } from "#metalbrain/claude/utils/findCommandFamily.ts";
export { hasHook } from "#metalbrain/claude/utils/hasHook.ts";
export { matchesHookEntry } from "#metalbrain/claude/utils/matchesHookEntry.ts";
export { readHookGroups } from "#metalbrain/claude/utils/readHookGroups.ts";
export { resolveClaudeAgentTranscript } from "#metalbrain/claude/utils/resolveClaudeAgentTranscript.ts";
// @end

// @barrel types
export type * from "#metalbrain/claude/types";
// @end

// @barrel adapters
export { checkClaudeSettings } from "#metalbrain/claude/adapters/checkClaudeSettings.ts";
export { claudeAgentRuntime } from "#metalbrain/claude/adapters/claudeAgentRuntime.ts";
export { claudeFrontmatter } from "#metalbrain/claude/adapters/claudeFrontmatter.ts";
export { dispatchClaudeAgent } from "#metalbrain/claude/adapters/dispatchClaudeAgent.ts";
export { listClaudeFiles } from "#metalbrain/claude/adapters/listClaudeFiles.ts";
// @end

// @barrel ports
export type * from "#metalbrain/claude/ports";
// @end
