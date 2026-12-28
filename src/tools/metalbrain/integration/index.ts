// @barrel adapters
export { createLintPlugin } from "#tools/metalbrain/integration/adapters/createLintPlugin.ts";
// @end

// @barrel operations
export { checkAgentFiles } from "#tools/metalbrain/integration/operations/checkAgentFiles.ts";
export { locateGeneratedRules } from "#tools/metalbrain/integration/operations/locateGeneratedRules.ts";
export { locateGithubSnapshot } from "#tools/metalbrain/integration/operations/locateGithubSnapshot.ts";
export { locateMetalbrainFile } from "#tools/metalbrain/integration/operations/locateMetalbrainFile.ts";
export { reportSyncedAgentFiles } from "#tools/metalbrain/integration/operations/reportSyncedAgentFiles.ts";
// @end

// @barrel setup
export { syncAgents } from "#tools/metalbrain/integration/setup/syncAgents.ts";
// @end
