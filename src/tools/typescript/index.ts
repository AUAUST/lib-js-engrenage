// @barrel setup
export { createRuntimeDataStep } from "#tools/typescript/setup/createRuntimeDataStep.ts";
export { createSourceEntryStep } from "#tools/typescript/setup/createSourceEntryStep.ts";
export { createTypescriptStep } from "#tools/typescript/setup/createTypescriptStep.ts";
export { syncAliases } from "#tools/typescript/setup/syncAliases.ts";
export { syncBarrelFiles } from "#tools/typescript/setup/syncBarrelFiles.ts";
export { syncEnvFile } from "#tools/typescript/setup/syncEnvFile.ts";
export { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";
export { syncWorkspaceFiles } from "#tools/typescript/setup/syncWorkspaceFiles.ts";
// @end

export { resolvePathAliases } from "#project/tsconfig/index.ts";
export { createLibraryCompiler } from "#tools/typescript/operations/createLibraryCompiler.ts";
export { formatModule } from "#tools/typescript/operations/formatModule.ts";
export { listTsconfigStubs } from "#tools/typescript/operations/listTsconfigStubs.ts";
export { listTsconfigTargets } from "#tools/typescript/operations/listTsconfigTargets.ts";
export { resolveDistTsconfig } from "#tools/typescript/operations/resolveDistTsconfig.ts";
export { resolveSourceDeclarationsFile } from "#tools/typescript/operations/resolveSourceDeclarationsFile.ts";
export { resolveTscArguments } from "#tools/typescript/operations/resolveTscArguments.ts";
export { resolveTscDistArguments } from "#tools/typescript/operations/resolveTscDistArguments.ts";
export { describeUncheckedInstances } from "#tools/typescript/utils/describeUncheckedInstances.ts";
export { describeUncheckedTests } from "#tools/typescript/utils/describeUncheckedTests.ts";
export { inferType } from "#tools/typescript/utils/inferType.ts";
export { resolveImportSpecifier } from "#tools/typescript/utils/resolveImportSpecifier.ts";
export { typescript } from "#tools/typescript/utils/typescript.ts";

// @barrel ports
export type * from "#tools/typescript/ports/BarrelExportsEntry.ts";
export type * from "#tools/typescript/ports/BarrelExportsResolver.ts";
// @end

// @barrel types
export type * from "#tools/typescript/types/BarrelExport.ts";
export type * from "#tools/typescript/types/BarrelModule.ts";
export type * from "#tools/typescript/types/BarrelPlan.ts";
export type * from "#tools/typescript/types/DefineDeclarations.ts";
export type * from "#tools/typescript/types/ImportTarget.ts";
export type * from "#tools/typescript/types/ModuleMatcher.ts";
export type * from "#tools/typescript/types/SkippedInstance.ts";
export type * from "#tools/typescript/types/TsconfigStub.ts";
export type * from "#tools/typescript/types/TypescriptOptions.ts";
// @end
export type { ApiGroup } from "#project/baseline/index.ts";
export type { SubpathImports } from "#project/package/index.ts";
export type {
  PathAlias,
  PathAliases,
  Paths,
  Tsconfig,
  TsconfigProducer,
  TsconfigTarget,
} from "#project/tsconfig/index.ts";
