// @barrel apis
export type * from "#project/config/apis";
// @end

// @barrel types
export type * from "#project/config/types";
// @end

// @barrel operations
export { checkCompatibility } from "#project/config/operations/checkCompatibility.ts";
export { composeConfig } from "#project/config/operations/composeConfig.ts";
export { createDefiner } from "#project/config/operations/createDefiner.ts";
export { createListWarnings } from "#project/config/operations/createListWarnings.ts";
export { listBuiltinExtensions } from "#project/config/operations/listBuiltinExtensions.ts";
export { listLocatedFiles } from "#project/config/operations/listLocatedFiles.ts";
export { loadBuiltinExtensions } from "#project/config/operations/loadBuiltinExtensions.ts";
export { loadPackageExtension } from "#project/config/operations/loadPackageExtension.ts";
export { loadPresetLayers } from "#project/config/operations/loadPresetLayers.ts";
export { loadValidatedConfig } from "#project/config/operations/loadValidatedConfig.ts";
export { locateSource } from "#project/config/operations/locateSource.ts";
export { selectEntry } from "#project/config/operations/selectEntry.ts";
export { validateConfig } from "#project/config/operations/validateConfig.ts";
// @end

// @barrel factories
export { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
export { createRawConfigLoader } from "#project/config/factories/createRawConfigLoader.ts";
export { createReadFiles } from "#project/config/factories/createReadFiles.ts";
// @end

// @barrel services
export { loadConfig } from "#project/config/services/loadConfig.ts";
// @end

// @barrel utils
export { anchorGlobs } from "#project/config/utils/anchorGlobs.ts";
export { assertSerializable } from "#project/config/utils/assertSerializable.ts";
export { checkDefinitions } from "#project/config/utils/checkDefinitions.ts";
export { checkDirectiveNames } from "#project/config/utils/checkDirectiveNames.ts";
export { checkFileParts } from "#project/config/utils/checkFileParts.ts";
export { checkPresetActivations } from "#project/config/utils/checkPresetActivations.ts";
export { checkScopeInputs } from "#project/config/utils/checkScopeInputs.ts";
export { createLocationMatcher } from "#project/config/utils/createLocationMatcher.ts";
export { createResourceIgnores } from "#project/config/utils/createResourceIgnores.ts";
export { explainInactive } from "#project/config/utils/explainInactive.ts";
export { isDeclaration } from "#project/config/utils/isDeclaration.ts";
export { isDefinition } from "#project/config/utils/isDefinition.ts";
export { isExtensionActive } from "#project/config/utils/isExtensionActive.ts";
export { isValidDeclaration } from "#project/config/utils/isValidDeclaration.ts";
export { isValidDefinition } from "#project/config/utils/isValidDefinition.ts";
export { isValidDescription } from "#project/config/utils/isValidDescription.ts";
export { listFindings } from "#project/config/utils/listFindings.ts";
export { listInputScopes } from "#project/config/utils/listInputScopes.ts";
export { listLocationGlobs } from "#project/config/utils/listLocationGlobs.ts";
export { listTakenFindings } from "#project/config/utils/listTakenFindings.ts";
export { locateFile } from "#project/config/utils/locateFile.ts";
export { memoizeByContext } from "#project/config/utils/memoizeByContext.ts";
export { readConfigPath } from "#project/config/utils/readConfigPath.ts";
export { readExtensions } from "#project/config/utils/readExtensions.ts";
export { readGlobLayers } from "#project/config/utils/readGlobLayers.ts";
export { readPackageDefinitions } from "#project/config/utils/readPackageDefinitions.ts";
export { relativeToScope } from "#project/config/utils/relativeToScope.ts";
export { resolveGlobal } from "#project/config/utils/resolveGlobal.ts";
export { resolveListedExtensions } from "#project/config/utils/resolveListedExtensions.ts";
export { serialize } from "#project/config/utils/serialize.ts";
export { settlePreset } from "#project/config/utils/settlePreset.ts";
// @end

// @barrel config/sections
export { extensionsSection } from "#project/config/config/sections/extensionsSection.ts";
export { resourcesSection } from "#project/config/config/sections/resourcesSection.ts";
// @end

// @barrel config/schemas
export { extensionChoicesSchema } from "#project/config/config/schemas/extensionChoicesSchema.ts";
export { extensionOptionSchema } from "#project/config/config/schemas/extensionOptionSchema.ts";
export { extensionSchema } from "#project/config/config/schemas/extensionSchema.ts";
export { extensionsOptionSchema } from "#project/config/config/schemas/extensionsOptionSchema.ts";
export { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";
// @end
