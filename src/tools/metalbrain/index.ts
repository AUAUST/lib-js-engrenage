export {
  createClaudeSettingsStep,
  createClaudeStep,
} from "#tools/metalbrain/claude";

// @barrel setup
export { createAgentRulesStep } from "#tools/metalbrain/setup/createAgentRulesStep.ts";
export { createAgentsStep } from "#tools/metalbrain/setup/createAgentsStep.ts";
export { createBacklogStep } from "#tools/metalbrain/setup/createBacklogStep.ts";
export { createPreferredAgentsStep } from "#tools/metalbrain/setup/createPreferredAgentsStep.ts";
export { syncAgentFiles } from "#tools/metalbrain/setup/syncAgentFiles.ts";
export { syncAgents } from "#tools/metalbrain/setup/syncAgents.ts";
// @end

// @barrel config/sections
export { agentsSection } from "#tools/metalbrain/config/sections/agentsSection.ts";
// @end

// @barrel adapters
export { createAgentFileCheck } from "#tools/metalbrain/adapters/createAgentFileCheck.ts";
export { createEslintFixFinder } from "#tools/metalbrain/adapters/createEslintFixFinder.ts";
export { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";
export { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
export { createSourceProvider } from "#tools/metalbrain/adapters/createSourceProvider.ts";
export { eslintFixTrap } from "#tools/metalbrain/adapters/eslintFixTrap.ts";
export { lintPlugin } from "#tools/metalbrain/adapters/lintPlugin.ts";
export { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
// @end

// @barrel operations
export { createReferenceContext } from "#tools/metalbrain/operations/createReferenceContext.ts";
export { fillReferenceBlock } from "#tools/metalbrain/operations/fillReferenceBlock.ts";
export { lintEditedFile } from "#tools/metalbrain/operations/lintEditedFile.ts";
export { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
export { listAgentReferenceFiles } from "#tools/metalbrain/operations/listAgentReferenceFiles.ts";
export { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";
export { listRuleGenerators } from "#tools/metalbrain/operations/listRuleGenerators.ts";
export { loadCodeFiles } from "#tools/metalbrain/operations/loadCodeFiles.ts";
export { loadContributions } from "#tools/metalbrain/operations/loadContributions.ts";
export { loadInstructionFormatter } from "#tools/metalbrain/operations/loadInstructionFormatter.ts";
export { reportSyncedAgentFiles } from "#tools/metalbrain/operations/reportSyncedAgentFiles.ts";
export { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
// @end

// @barrel config/schemas
export { agentsSchema } from "#tools/metalbrain/config/schemas/agentsSchema.ts";
// @end

// @barrel types
export type * from "#tools/metalbrain/types";
// @end

// @barrel utils

// @end
