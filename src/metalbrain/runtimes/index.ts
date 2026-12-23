// @barrel config/declarers
export { declareAgentOptions } from "#metalbrain/runtimes/config/declarers/declareAgentOptions.ts";
// @end

export {
  checkThoroughness,
  findBriefLevel,
  findIssuingMessage,
  findModelFact,
  findPriceTier,
  isFiniteNumber,
  isMissingFile,
  isRecord,
  isText,
  isThoroughnessLevel,
  logToolCall,
  mainAgent,
  measureContext,
  parseAssistantMessages,
  parseModelFacts,
  parseThoroughnessLimits,
  parseThoroughnessState,
  parseToolPayload,
  parseTranscriptLine,
  priceMessage,
  priceTokens,
  readAppendedLines,
  readFirstPrompt,
  readIssuingMessage,
  readLatestContext,
  readModelFacts,
  readPromptText,
  readThoroughnessLimits,
  recordCallStart,
  resolveMainWorktree,
  resolveStartFile,
  resolveTranscript,
  scanTranscriptTail,
  statsDirectory,
  thoroughnessExtension,
  thoroughnessLevels,
  toFailOpenOutput,
  toHookOutput,
} from "#metalbrain/runtimes/hooks";

// @barrel operations
export { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
export { checkAgentHooks } from "#metalbrain/runtimes/operations/checkAgentHooks.ts";
export { checkAgentResume } from "#metalbrain/runtimes/operations/checkAgentResume.ts";
export { checkAgents } from "#metalbrain/runtimes/operations/checkAgents.ts";
export { findShellTrap } from "#metalbrain/runtimes/operations/findShellTrap.ts";
export { getAgentDefinitions } from "#metalbrain/runtimes/operations/getAgentDefinitions.ts";
export { getInstructionTemplates } from "#metalbrain/runtimes/operations/getInstructionTemplates.ts";
export { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
export { listAgentSessions } from "#metalbrain/runtimes/operations/listAgentSessions.ts";
export { placeSkillFiles } from "#metalbrain/runtimes/operations/placeSkillFiles.ts";
export { readAgentProgress } from "#metalbrain/runtimes/operations/readAgentProgress.ts";
export { readAgentRun } from "#metalbrain/runtimes/operations/readAgentRun.ts";
export { readAgentRuns } from "#metalbrain/runtimes/operations/readAgentRuns.ts";
export { readClaudeAgentMeta } from "#metalbrain/runtimes/operations/readClaudeAgentMeta.ts";
export { readClaudeTranscript } from "#metalbrain/runtimes/operations/readClaudeTranscript.ts";
export { readRunningAgents } from "#metalbrain/runtimes/operations/readRunningAgents.ts";
export { reconcileClaudeRuns } from "#metalbrain/runtimes/operations/reconcileClaudeRuns.ts";
export { recordClaudeRun } from "#metalbrain/runtimes/operations/recordClaudeRun.ts";
export { startAgentRun } from "#metalbrain/runtimes/operations/startAgentRun.ts";
export { syncHooks } from "#metalbrain/runtimes/operations/syncHooks.ts";
export { validateHookPayload } from "#metalbrain/runtimes/operations/validateHookPayload.ts";
export { writeAgentRun } from "#metalbrain/runtimes/operations/writeAgentRun.ts";
// @end

// @barrel types
export type * from "#metalbrain/runtimes/types";
// @end

// @barrel utils
export { attributeAgentCommits } from "#metalbrain/runtimes/utils/attributeAgentCommits.ts";
export { createDispatchEnvironment } from "#metalbrain/runtimes/utils/createDispatchEnvironment.ts";
export { createHookCommand } from "#metalbrain/runtimes/utils/createHookCommand.ts";
export { findCommandFamily } from "#metalbrain/runtimes/utils/findCommandFamily.ts";
export { findOutputOverrun } from "#metalbrain/runtimes/utils/findOutputOverrun.ts";
export { findWordCapVerdict } from "#metalbrain/runtimes/utils/findWordCapVerdict.ts";
export { formatAgentAggregate } from "#metalbrain/runtimes/utils/formatAgentAggregate.ts";
export { formatAgentCheck } from "#metalbrain/runtimes/utils/formatAgentCheck.ts";
export { formatAgentCost } from "#metalbrain/runtimes/utils/formatAgentCost.ts";
export { formatAgentGroups } from "#metalbrain/runtimes/utils/formatAgentGroups.ts";
export { formatAgentLimits } from "#metalbrain/runtimes/utils/formatAgentLimits.ts";
export { formatAgentOutcomes } from "#metalbrain/runtimes/utils/formatAgentOutcomes.ts";
export { formatAgentProgress } from "#metalbrain/runtimes/utils/formatAgentProgress.ts";
export { formatAgentRuns } from "#metalbrain/runtimes/utils/formatAgentRuns.ts";
export { formatCount } from "#metalbrain/runtimes/utils/formatCount.ts";
export { formatSkippedFiles } from "#metalbrain/runtimes/utils/formatSkippedFiles.ts";
export { hasPreferredAgents } from "#metalbrain/runtimes/utils/hasPreferredAgents.ts";
export { matchesHookEntry } from "#metalbrain/runtimes/utils/matchesHookEntry.ts";
export { parseAgentRun } from "#metalbrain/runtimes/utils/parseAgentRun.ts";
export { parseAgentRunFile } from "#metalbrain/runtimes/utils/parseAgentRunFile.ts";
export { priceAgentUsage } from "#metalbrain/runtimes/utils/priceAgentUsage.ts";
export { readBriefLines } from "#metalbrain/runtimes/utils/readBriefLines.ts";
export { renderAgentLimits } from "#metalbrain/runtimes/utils/renderAgentLimits.ts";
export { resolveAgentRunFile } from "#metalbrain/runtimes/utils/resolveAgentRunFile.ts";
export { resolveClaudeAgentTranscript } from "#metalbrain/runtimes/utils/resolveClaudeAgentTranscript.ts";
export { resolveHookDirectory } from "#metalbrain/runtimes/utils/resolveHookDirectory.ts";
export { summarizeAgentCalls } from "#metalbrain/runtimes/utils/summarizeAgentCalls.ts";
export { summarizeAgentTask } from "#metalbrain/runtimes/utils/summarizeAgentTask.ts";
export { weighAgentUsage } from "#metalbrain/runtimes/utils/weighAgentUsage.ts";
// @end

// @barrel ports
export type * from "#metalbrain/runtimes/ports";
// @end

// @barrel config/schemas
export { agentSchema } from "#metalbrain/runtimes/config/schemas/agentSchema.ts";
export { limitSchema } from "#metalbrain/runtimes/config/schemas/limitSchema.ts";
export { preferredSchema } from "#metalbrain/runtimes/config/schemas/preferredSchema.ts";
// @end
