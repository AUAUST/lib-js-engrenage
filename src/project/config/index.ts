// @barrel apis
export type * from "#project/config/apis/Definer";
// @end

// @barrel types
export type * from "#project/config/types/ConfigContext";
export type * from "#project/config/types/ConfigKey";
export type * from "#project/config/types/ConfigResolver";
export type * from "#project/config/types/ConfigSections";
export type * from "#project/config/types/ConfigSlots";
export type * from "#project/config/types/Declaration";
export type * from "#project/config/types/DeclarationOptions";
export type * from "#project/config/types/Definition";
export type * from "#project/config/types/DefinitionOptions";
export type * from "#project/config/types/Dependencies";
export type * from "#project/config/types/DirectiveDeclaration";
export type * from "#project/config/types/DirectiveFill";
export type * from "#project/config/types/Extension";
export type * from "#project/config/types/ExtensionActivation";
export type * from "#project/config/types/ExtensionOption";
export type * from "#project/config/types/ExtensionSections";
export type * from "#project/config/types/FileLocation";
export type * from "#project/config/types/FileResource";
export type * from "#project/config/types/GlobalScope";
export type * from "#project/config/types/InputScope";
export type * from "#project/config/types/KeyDeclaration";
export type * from "#project/config/types/KeyScope";
export type * from "#project/config/types/LoadedConfig";
export type * from "#project/config/types/LocatedResource";
export type * from "#project/config/types/RawConfig";
export type * from "#project/config/types/ResolvedDeclaration";
export type * from "#project/config/types/ResolvedDefinition";
export type * from "#project/config/types/ResolvedGlobal";
export type * from "#project/config/types/ResolvedGlobals";
export type * from "#project/config/types/ResolvedResources";
export type * from "#project/config/types/ResolvedRuntimeSettings";
export type * from "#project/config/types/SectionsOf";
// @end

// @barrel operations
export { createDefiner } from "#project/config/operations/createDefiner";
export { createProjectConfig } from "#project/config/operations/createProjectConfig";
export { loadConfig } from "#project/config/operations/loadConfig";
export { loadValidatedConfig } from "#project/config/operations/loadValidatedConfig";
export { readRawConfig } from "#project/config/operations/readRawConfig";
export { selectEntry } from "#project/config/operations/selectEntry";
export { validateConfig } from "#project/config/operations/validateConfig";
// @end

// @barrel utils
export { assertSerializable } from "#project/config/utils/assertSerializable";
export { checkCompatibility } from "#project/config/utils/checkCompatibility";
export { checkDirectiveNames } from "#project/config/utils/checkDirectiveNames";
export { checkFileParts } from "#project/config/utils/checkFileParts";
export { checkPresetActivations } from "#project/config/utils/checkPresetActivations";
export { checkScopeInputs } from "#project/config/utils/checkScopeInputs";
export { createResourceIgnores } from "#project/config/utils/createResourceIgnores";
export { describeRemovedKey } from "#project/config/utils/describeRemovedKey";
export { explainInactive } from "#project/config/utils/explainInactive";
export { flattenExtensions } from "#project/config/utils/flattenExtensions";
export { flattenInput } from "#project/config/utils/flattenInput";
export { isDeclaration } from "#project/config/utils/isDeclaration";
export { isDefinition } from "#project/config/utils/isDefinition";
export { isExtensionActive } from "#project/config/utils/isExtensionActive";
export { isValidDeclaration } from "#project/config/utils/isValidDeclaration";
export { isValidDefinition } from "#project/config/utils/isValidDefinition";
export { isValidDescription } from "#project/config/utils/isValidDescription";
export { listInputScopes } from "#project/config/utils/listInputScopes";
export { listLocationGlobs } from "#project/config/utils/listLocationGlobs";
export { locateFile } from "#project/config/utils/locateFile";
export { memoizeByContext } from "#project/config/utils/memoizeByContext";
export { readConfigPath } from "#project/config/utils/readConfigPath";
export { readGlobLayers } from "#project/config/utils/readGlobLayers";
export { relativeToScope } from "#project/config/utils/relativeToScope";
export { resolveGlobal } from "#project/config/utils/resolveGlobal";
export { serialize } from "#project/config/utils/serialize";
// @end

// @barrel config/sections
export { extensionsSection } from "#project/config/config/sections/extensionsSection";
export { resourcesSection } from "#project/config/config/sections/resourcesSection";
// @end

// @barrel config/schemas
export { extensionOptionSchema } from "#project/config/config/schemas/extensionOptionSchema";
export { extensionSchema } from "#project/config/config/schemas/extensionSchema";
export { extensionsSchema } from "#project/config/config/schemas/extensionsSchema";
// @end
