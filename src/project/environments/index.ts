// @barrel config/declarers
export { declareCodeEnvironment } from "#project/environments/config/declarers/declareCodeEnvironment.ts";
// @end

// @barrel utils
export { composeTestsPatterns } from "#project/environments/utils/composeTestsPatterns.ts";
export { composeVariantPatterns } from "#project/environments/utils/composeVariantPatterns.ts";
export { createEnvironmentPreset } from "#project/environments/utils/createEnvironmentPreset.ts";
export { describeScopedOption } from "#project/environments/utils/describeScopedOption.ts";
export { getOptionsKey } from "#project/environments/utils/getOptionsKey.ts";
export { listLanguageFiles } from "#project/environments/utils/listLanguageFiles.ts";
export { readInputDirs } from "#project/environments/utils/readInputDirs.ts";
export { toDefaultTsconfigFile } from "#project/environments/utils/toDefaultTsconfigFile.ts";
// @end

// @barrel ports
export type * from "#project/environments/ports";
// @end

// @barrel types
export type * from "#project/environments/types";
// @end

// @barrel config/schemas
export { aliasesSchema } from "#project/environments/config/schemas/aliasesSchema.ts";
export { binSchema } from "#project/environments/config/schemas/binSchema.ts";
export { dataSchema } from "#project/environments/config/schemas/dataSchema.ts";
export { defineSchema } from "#project/environments/config/schemas/defineSchema.ts";
export { environmentRegistrationSchema } from "#project/environments/config/schemas/environmentRegistrationSchema.ts";
export { environmentsSchema } from "#project/environments/config/schemas/environmentsSchema.ts";
export { environmentTsconfigSchema } from "#project/environments/config/schemas/environmentTsconfigSchema.ts";
export { executionSchema } from "#project/environments/config/schemas/executionSchema.ts";
export { globalsSchema } from "#project/environments/config/schemas/globalsSchema.ts";
export { referenceSchema } from "#project/environments/config/schemas/referenceSchema.ts";
export { runtimeSchema } from "#project/environments/config/schemas/runtimeSchema.ts";
export { scriptsSchema } from "#project/environments/config/schemas/scriptsSchema.ts";
export { sourceSchema } from "#project/environments/config/schemas/sourceSchema.ts";
export { staticSchema } from "#project/environments/config/schemas/staticSchema.ts";
export { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
export { toolingSchema } from "#project/environments/config/schemas/toolingSchema.ts";
// @end

// @barrel operations
export { createDefine } from "#project/environments/operations/createDefine.ts";
export { createEnvironmentTsconfig } from "#project/environments/operations/createEnvironmentTsconfig.ts";
export { createEnvironmentTsconfigFinder } from "#project/environments/operations/createEnvironmentTsconfigFinder.ts";
export { createLanguageExtensions } from "#project/environments/operations/createLanguageExtensions.ts";
export { createLanguageFileMatcher } from "#project/environments/operations/createLanguageFileMatcher.ts";
export { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
export { discoverEnvironment } from "#project/environments/operations/discoverEnvironment.ts";
export { listEnvironmentEntries } from "#project/environments/operations/listEnvironmentEntries.ts";
export { listEnvironmentRuntimes } from "#project/environments/operations/listEnvironmentRuntimes.ts";
export { listForeignNamespaces } from "#project/environments/operations/listForeignNamespaces.ts";
export { listNamespaceEnvironments } from "#project/environments/operations/listNamespaceEnvironments.ts";
export { listNamespacePlacements } from "#project/environments/operations/listNamespacePlacements.ts";
export { listPlacementGlobs } from "#project/environments/operations/listPlacementGlobs.ts";
export { listTsconfigRegistrations } from "#project/environments/operations/listTsconfigRegistrations.ts";
export { readEnvironment } from "#project/environments/operations/readEnvironment.ts";
export { readEnvironmentLanguages } from "#project/environments/operations/readEnvironmentLanguages.ts";
export { readEnvironmentOptions } from "#project/environments/operations/readEnvironmentOptions.ts";
export { readEnvironments } from "#project/environments/operations/readEnvironments.ts";
export { readIgnoredGlobs } from "#project/environments/operations/readIgnoredGlobs.ts";
export { readLayoutContext } from "#project/environments/operations/readLayoutContext.ts";
export { readScopeNamespaces } from "#project/environments/operations/readScopeNamespaces.ts";
export { readSelectedLanguage } from "#project/environments/operations/readSelectedLanguage.ts";
export { readSelectedLanguages } from "#project/environments/operations/readSelectedLanguages.ts";
export { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
export { readTestsExtension } from "#project/environments/operations/readTestsExtension.ts";
export { resolveBinExecutables } from "#project/environments/operations/resolveBinExecutables.ts";
export { resolveDirectoryEnvironment } from "#project/environments/operations/resolveDirectoryEnvironment.ts";
export { resolveEntriesRuntime } from "#project/environments/operations/resolveEntriesRuntime.ts";
export { resolveEnvironment } from "#project/environments/operations/resolveEnvironment.ts";
export { resolveEnvironmentTsconfig } from "#project/environments/operations/resolveEnvironmentTsconfig.ts";
export { resolveSharedEntriesRuntime } from "#project/environments/operations/resolveSharedEntriesRuntime.ts";
export { selectLanguages } from "#project/environments/operations/selectLanguages.ts";
// @end

// @barrel config/sections
export { binOptionsSection } from "#project/environments/config/sections/binOptionsSection.ts";
export { binSection } from "#project/environments/config/sections/binSection.ts";
export { dataOptionsSection } from "#project/environments/config/sections/dataOptionsSection.ts";
export { dataSection } from "#project/environments/config/sections/dataSection.ts";
export { defineSection } from "#project/environments/config/sections/defineSection.ts";
export { environmentClaimsSection } from "#project/environments/config/sections/environmentClaimsSection.ts";
export { environmentGlobalsSection } from "#project/environments/config/sections/environmentGlobalsSection.ts";
export { environmentLanguagesSection } from "#project/environments/config/sections/environmentLanguagesSection.ts";
export { environmentPresetsSection } from "#project/environments/config/sections/environmentPresetsSection.ts";
export { environmentsSection } from "#project/environments/config/sections/environmentsSection.ts";
export { environmentTsconfigsSection } from "#project/environments/config/sections/environmentTsconfigsSection.ts";
export { executionSection } from "#project/environments/config/sections/executionSection.ts";
export { namespaceKindOverridesSection } from "#project/environments/config/sections/namespaceKindOverridesSection.ts";
export { namespaceKindsSection } from "#project/environments/config/sections/namespaceKindsSection.ts";
export { referenceOptionsSection } from "#project/environments/config/sections/referenceOptionsSection.ts";
export { referenceSection } from "#project/environments/config/sections/referenceSection.ts";
export { runtimeSection } from "#project/environments/config/sections/runtimeSection.ts";
export { scriptsOptionsSection } from "#project/environments/config/sections/scriptsOptionsSection.ts";
export { scriptsSection } from "#project/environments/config/sections/scriptsSection.ts";
export { sourceOptionsSection } from "#project/environments/config/sections/sourceOptionsSection.ts";
export { sourceSection } from "#project/environments/config/sections/sourceSection.ts";
export { staticOptionsSection } from "#project/environments/config/sections/staticOptionsSection.ts";
export { staticSection } from "#project/environments/config/sections/staticSection.ts";
export { testsOptionsSection } from "#project/environments/config/sections/testsOptionsSection.ts";
export { testsSection } from "#project/environments/config/sections/testsSection.ts";
export { toolingOptionsSection } from "#project/environments/config/sections/toolingOptionsSection.ts";
export { toolingSection } from "#project/environments/config/sections/toolingSection.ts";
// @end
