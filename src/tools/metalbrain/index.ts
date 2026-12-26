export {
  createClaudeSettingsStep,
  createClaudeStep,
} from "#tools/metalbrain/claude";

export { defineMetalbrainConfig } from "#tools/metalbrain/definer";

export { loadMetalbrain } from "#tools/metalbrain/package";

// @barrel setup
export { createAgentRulesStep } from "#tools/metalbrain/setup/createAgentRulesStep.ts";
export { createAgentsStep } from "#tools/metalbrain/setup/createAgentsStep.ts";
export { createBacklogStep } from "#tools/metalbrain/setup/createBacklogStep.ts";
export { createPreferredAgentsStep } from "#tools/metalbrain/setup/createPreferredAgentsStep.ts";
export { syncAgents } from "#tools/metalbrain/setup/syncAgents.ts";
// @end

// @barrel config/sections
export { agentsSection } from "#tools/metalbrain/config/sections/agentsSection.ts";
// @end

// @barrel adapters
export { createAgentFileCheck } from "#tools/metalbrain/adapters/createAgentFileCheck.ts";
export { createEslintFixFinder } from "#tools/metalbrain/adapters/createEslintFixFinder.ts";
export { createHookGuards } from "#tools/metalbrain/adapters/createHookGuards.ts";
export { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
export { createLintPlugin } from "#tools/metalbrain/adapters/createLintPlugin.ts";
export { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";
export { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
export { createSourceProvider } from "#tools/metalbrain/adapters/createSourceProvider.ts";
export { eslintFixTrap } from "#tools/metalbrain/adapters/eslintFixTrap.ts";
export { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";
export { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
export { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
// @end

// @barrel operations
export { checkStop } from "#tools/metalbrain/operations/checkStop.ts";
export { createReferenceContext } from "#tools/metalbrain/operations/createReferenceContext.ts";
export { fillReferenceBlock } from "#tools/metalbrain/operations/fillReferenceBlock.ts";
export { findDisclosure } from "#tools/metalbrain/operations/findDisclosure.ts";
export { lintEditedFile } from "#tools/metalbrain/operations/lintEditedFile.ts";
export { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
export { listAgentNames } from "#tools/metalbrain/operations/listAgentNames.ts";
export { listAgentReferenceFiles } from "#tools/metalbrain/operations/listAgentReferenceFiles.ts";
export { listInstructionPackages } from "#tools/metalbrain/operations/listInstructionPackages.ts";
export { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";
export { listMarkedFiles } from "#tools/metalbrain/operations/listMarkedFiles.ts";
export { listRuleGenerators } from "#tools/metalbrain/operations/listRuleGenerators.ts";
export { loadAgentNames } from "#tools/metalbrain/operations/loadAgentNames.ts";
export { loadAgentRuntimes } from "#tools/metalbrain/operations/loadAgentRuntimes.ts";
export { loadCodeFiles } from "#tools/metalbrain/operations/loadCodeFiles.ts";
export { loadContributions } from "#tools/metalbrain/operations/loadContributions.ts";
export { loadGithubOptions } from "#tools/metalbrain/operations/loadGithubOptions.ts";
export { loadInstructionFormatter } from "#tools/metalbrain/operations/loadInstructionFormatter.ts";
export { loadReferenceRenamer } from "#tools/metalbrain/operations/loadReferenceRenamer.ts";
export { locateOwnExport } from "#tools/metalbrain/operations/locateOwnExport.ts";
export { refuseCopyReferences } from "#tools/metalbrain/operations/refuseCopyReferences.ts";
export { refuseMovedOptions } from "#tools/metalbrain/operations/refuseMovedOptions.ts";
export { renameCopyReferences } from "#tools/metalbrain/operations/renameCopyReferences.ts";
export { reportSyncedAgentFiles } from "#tools/metalbrain/operations/reportSyncedAgentFiles.ts";
export { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
export { writeSyncedFiles } from "#tools/metalbrain/operations/writeSyncedFiles.ts";
// @end

// @barrel config/schemas
export { agentsSchema } from "#tools/metalbrain/config/schemas/agentsSchema.ts";
export { preferredSchema } from "#tools/metalbrain/config/schemas/preferredSchema.ts";
// @end

// @barrel types
export type * from "#tools/metalbrain/types";
// @end

// @barrel utils
export { selectPreferredAgents } from "#tools/metalbrain/utils/selectPreferredAgents.ts";
// @end
