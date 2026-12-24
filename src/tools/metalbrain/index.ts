export {
  createClaudeSettingsStep,
  createClaudeStep,
} from "#tools/metalbrain/claude";

// @barrel setup
export { checkCitations } from "#tools/metalbrain/setup/checkCitations.ts";
export { checkFragmentFiles } from "#tools/metalbrain/setup/checkFragmentFiles.ts";
export { checkReadings } from "#tools/metalbrain/setup/checkReadings.ts";
export { checkRecords } from "#tools/metalbrain/setup/checkRecords.ts";
export { checkTableCells } from "#tools/metalbrain/setup/checkTableCells.ts";
export { checkWordCaps } from "#tools/metalbrain/setup/checkWordCaps.ts";
export { createAgentRulesStep } from "#tools/metalbrain/setup/createAgentRulesStep.ts";
export { createAgentsStep } from "#tools/metalbrain/setup/createAgentsStep.ts";
export { createBacklogStep } from "#tools/metalbrain/setup/createBacklogStep.ts";
export { createPreferredAgentsStep } from "#tools/metalbrain/setup/createPreferredAgentsStep.ts";
export { syncAgentFiles } from "#tools/metalbrain/setup/syncAgentFiles.ts";
export { syncAgents } from "#tools/metalbrain/setup/syncAgents.ts";
export { syncGeneratedRules } from "#tools/metalbrain/setup/syncGeneratedRules.ts";
// @end

// @barrel config/sections
export { agentsSection } from "#tools/metalbrain/config/sections/agentsSection.ts";
// @end

// @barrel adapters
export { claudeHostChecks } from "#tools/metalbrain/adapters/claudeHostChecks.ts";
export { createAgentCommitLister } from "#tools/metalbrain/adapters/createAgentCommitLister.ts";
export { createCitationPolicy } from "#tools/metalbrain/adapters/createCitationPolicy.ts";
export { createDraftSettler } from "#tools/metalbrain/adapters/createDraftSettler.ts";
export { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";
export { findEslintFixTrap } from "#tools/metalbrain/adapters/findEslintFixTrap.ts";
// @end

// @barrel operations
export { checkAgentDispatch } from "#tools/metalbrain/operations/checkAgentDispatch.ts";
export { checkProjectAgents } from "#tools/metalbrain/operations/checkProjectAgents.ts";
export { createReferenceContext } from "#tools/metalbrain/operations/createReferenceContext.ts";
export { dispatchAgent } from "#tools/metalbrain/operations/dispatchAgent.ts";
export { fillCompass } from "#tools/metalbrain/operations/fillCompass.ts";
export { fillReferenceBlock } from "#tools/metalbrain/operations/fillReferenceBlock.ts";
export { getAgentRuntimes } from "#tools/metalbrain/operations/getAgentRuntimes.ts";
export { guardClaudeDispatch } from "#tools/metalbrain/operations/guardClaudeDispatch.ts";
export { guardClaudeGit } from "#tools/metalbrain/operations/guardClaudeGit.ts";
export { guardClaudeGithub } from "#tools/metalbrain/operations/guardClaudeGithub.ts";
export { guardClaudeResume } from "#tools/metalbrain/operations/guardClaudeResume.ts";
export { guardClaudeShell } from "#tools/metalbrain/operations/guardClaudeShell.ts";
export { guardClaudeToolUse } from "#tools/metalbrain/operations/guardClaudeToolUse.ts";
export { hintInstructions } from "#tools/metalbrain/operations/hintInstructions.ts";
export { isProjectFile } from "#tools/metalbrain/operations/isProjectFile.ts";
export { limitClaudeOutput } from "#tools/metalbrain/operations/limitClaudeOutput.ts";
export { lintClaudeEdit } from "#tools/metalbrain/operations/lintClaudeEdit.ts";
export { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
export { listAgentReferenceFiles } from "#tools/metalbrain/operations/listAgentReferenceFiles.ts";
export { listGeneratedRules } from "#tools/metalbrain/operations/listGeneratedRules.ts";
export { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";
export { listMissingExtensionRules } from "#tools/metalbrain/operations/listMissingExtensionRules.ts";
export { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
export { loadFragmentRenderer } from "#tools/metalbrain/operations/loadFragmentRenderer.ts";
export { loadInstructionFormatter } from "#tools/metalbrain/operations/loadInstructionFormatter.ts";
export { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
export { loadIssueCheckouts } from "#tools/metalbrain/operations/loadIssueCheckouts.ts";
export { loadLoadPlans } from "#tools/metalbrain/operations/loadLoadPlans.ts";
export { loadMetalbrainFacts } from "#tools/metalbrain/operations/loadMetalbrainFacts.ts";
export { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";
export { loadWorkspace } from "#tools/metalbrain/operations/loadWorkspace.ts";
export { locateInstruction } from "#tools/metalbrain/operations/locateInstruction.ts";
export { measureGithubCommand } from "#tools/metalbrain/operations/measureGithubCommand.ts";
export { recordClaudeStop } from "#tools/metalbrain/operations/recordClaudeStop.ts";
export { renderInstructions } from "#tools/metalbrain/operations/renderInstructions.ts";
export { reportAgentChecks } from "#tools/metalbrain/operations/reportAgentChecks.ts";
export { reportMissingCompass } from "#tools/metalbrain/operations/reportMissingCompass.ts";
export { reportMissingExtensionRules } from "#tools/metalbrain/operations/reportMissingExtensionRules.ts";
export { reportSyncedAgentChecks } from "#tools/metalbrain/operations/reportSyncedAgentChecks.ts";
export { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
export { resolveRecordWriteOptions } from "#tools/metalbrain/operations/resolveRecordWriteOptions.ts";
export { startClaudeRun } from "#tools/metalbrain/operations/startClaudeRun.ts";
// @end

// @barrel config/schemas
export { agentsSchema } from "#tools/metalbrain/config/schemas/agentsSchema.ts";
// @end

// @barrel types
export type * from "#tools/metalbrain/types";
// @end

// @barrel utils
export { createIssueParser } from "#tools/metalbrain/utils/createIssueParser.ts";
export { filterAgents } from "#tools/metalbrain/utils/filterAgents.ts";
export { listCitations } from "#tools/metalbrain/utils/listCitations.ts";
// @end
