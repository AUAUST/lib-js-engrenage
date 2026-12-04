// @barrel apis
export type * from "#project/config/apis/Definer.ts";
// @end

// @barrel types
export type * from "#project/config/types/ConfigContext.ts";
export type * from "#project/config/types/ConfigKey.ts";
export type * from "#project/config/types/ConfigResolver.ts";
export type * from "#project/config/types/ConfigSections.ts";
export type * from "#project/config/types/ConfigSlots.ts";
export type * from "#project/config/types/Declaration.ts";
export type * from "#project/config/types/DeclarationOptions.ts";
export type * from "#project/config/types/Definition.ts";
export type * from "#project/config/types/DefinitionOptions.ts";
export type * from "#project/config/types/Dependencies.ts";
export type * from "#project/config/types/DirectiveDeclaration.ts";
export type * from "#project/config/types/DirectiveFill.ts";
export type * from "#project/config/types/Extension.ts";
export type * from "#project/config/types/ExtensionActivation.ts";
export type * from "#project/config/types/ExtensionOption.ts";
export type * from "#project/config/types/ExtensionSections.ts";
export type * from "#project/config/types/FileLocation.ts";
export type * from "#project/config/types/FileResource.ts";
export type * from "#project/config/types/GlobalScope.ts";
export type * from "#project/config/types/InputScope.ts";
export type * from "#project/config/types/KeyDeclaration.ts";
export type * from "#project/config/types/KeyScope.ts";
export type * from "#project/config/types/LoadedConfig.ts";
export type * from "#project/config/types/LocatedResource.ts";
export type * from "#project/config/types/RawConfig.ts";
export type * from "#project/config/types/ResolvedDeclaration.ts";
export type * from "#project/config/types/ResolvedDefinition.ts";
export type * from "#project/config/types/ResolvedGlobal.ts";
export type * from "#project/config/types/ResolvedGlobals.ts";
export type * from "#project/config/types/ResolvedResources.ts";
export type * from "#project/config/types/ResolvedRuntimeSettings.ts";
export type * from "#project/config/types/SectionsOf.ts";
// @end

// @barrel operations
export { createDefiner } from "#project/config/operations/createDefiner.ts";
export { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
export { loadConfig } from "#project/config/operations/loadConfig.ts";
export { loadValidatedConfig } from "#project/config/operations/loadValidatedConfig.ts";
export { readRawConfig } from "#project/config/operations/readRawConfig.ts";
export { selectEntry } from "#project/config/operations/selectEntry.ts";
export { validateConfig } from "#project/config/operations/validateConfig.ts";
// @end

// @barrel utils
export { assertSerializable } from "#project/config/utils/assertSerializable.ts";
export { checkCompatibility } from "#project/config/utils/checkCompatibility.ts";
export { checkDirectiveNames } from "#project/config/utils/checkDirectiveNames.ts";
export { checkFileParts } from "#project/config/utils/checkFileParts.ts";
export { checkPresetActivations } from "#project/config/utils/checkPresetActivations.ts";
export { checkScopeInputs } from "#project/config/utils/checkScopeInputs.ts";
export { createResourceIgnores } from "#project/config/utils/createResourceIgnores.ts";
export { describeRemovedKey } from "#project/config/utils/describeRemovedKey.ts";
export { explainInactive } from "#project/config/utils/explainInactive.ts";
export { flattenExtensions } from "#project/config/utils/flattenExtensions.ts";
export { flattenInput } from "#project/config/utils/flattenInput.ts";
export { isDeclaration } from "#project/config/utils/isDeclaration.ts";
export { isDefinition } from "#project/config/utils/isDefinition.ts";
export { isExtensionActive } from "#project/config/utils/isExtensionActive.ts";
export { isValidDeclaration } from "#project/config/utils/isValidDeclaration.ts";
export { isValidDefinition } from "#project/config/utils/isValidDefinition.ts";
export { isValidDescription } from "#project/config/utils/isValidDescription.ts";
export { listInputScopes } from "#project/config/utils/listInputScopes.ts";
export { listLocationGlobs } from "#project/config/utils/listLocationGlobs.ts";
export { locateFile } from "#project/config/utils/locateFile.ts";
export { memoizeByContext } from "#project/config/utils/memoizeByContext.ts";
export { readConfigPath } from "#project/config/utils/readConfigPath.ts";
export { readGlobLayers } from "#project/config/utils/readGlobLayers.ts";
export { relativeToScope } from "#project/config/utils/relativeToScope.ts";
export { resolveGlobal } from "#project/config/utils/resolveGlobal.ts";
export { serialize } from "#project/config/utils/serialize.ts";
// @end

// @barrel config/sections
export { extensionsSection } from "#project/config/config/sections/extensionsSection.ts";
export { resourcesSection } from "#project/config/config/sections/resourcesSection.ts";
// @end

// @barrel config/schemas
export { extensionOptionSchema } from "#project/config/config/schemas/extensionOptionSchema.ts";
export { extensionSchema } from "#project/config/config/schemas/extensionSchema.ts";
export { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";
// @end
