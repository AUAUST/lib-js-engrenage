export { createCommandHost } from "#project/structure/adapters/createCommandHost.ts";
export { createTestFileMatcher } from "#project/structure/operations/createTestFileMatcher.ts";
export { describeProjectDirectories } from "#project/structure/operations/describeProjectDirectories.ts";
export { listImportableEnvironments } from "#project/structure/operations/listImportableEnvironments.ts";
export { listImportedScopes } from "#project/structure/operations/listImportedScopes.ts";
export { reportStructure } from "#project/structure/operations/reportStructure.ts";
export { resolveAliases } from "#project/structure/operations/resolveAliases.ts";
export { resolveScopeExports } from "#project/structure/operations/resolveScopeExports.ts";
export { selectEnvironmentFiles } from "#project/structure/operations/selectEnvironmentFiles.ts";

// @barrel types
export type * from "#project/structure/types";
// @end

// @barrel config/schemas
export { structureSchema } from "#project/structure/config/schemas/structureSchema.ts";
// @end

// @barrel utils
export { createDirectoryAlias } from "#project/structure/utils/createDirectoryAlias.ts";
export { createFileAlias } from "#project/structure/utils/createFileAlias.ts";
export { createImportResolver } from "#project/structure/utils/createImportResolver.ts";
export { getAliasTarget } from "#project/structure/utils/getAliasTarget.ts";
export { isAliasedNamespaceKind } from "#project/structure/utils/isAliasedNamespaceKind.ts";
export { isModuleLanguage } from "#project/structure/utils/isModuleLanguage.ts";
export { listDirectoryEnvironments } from "#project/structure/utils/listDirectoryEnvironments.ts";
export { listModuleDeclarations } from "#project/structure/utils/listModuleDeclarations.ts";
export { listModuleExtensions } from "#project/structure/utils/listModuleExtensions.ts";
// @end

// @barrel config/sections
export { aliasesSection } from "#project/structure/config/sections/aliasesSection.ts";
export { aliasScopesSection } from "#project/structure/config/sections/aliasScopesSection.ts";
export { contextSection } from "#project/structure/config/sections/contextSection.ts";
export { effectsSection } from "#project/structure/config/sections/effectsSection.ts";
export { entitiesSection } from "#project/structure/config/sections/entitiesSection.ts";
export { entityScopesSection } from "#project/structure/config/sections/entityScopesSection.ts";
export { environmentRolesSection } from "#project/structure/config/sections/environmentRolesSection.ts";
export { filesSection } from "#project/structure/config/sections/filesSection.ts";
export { importGrantsSection } from "#project/structure/config/sections/importGrantsSection.ts";
export { importResolverSection } from "#project/structure/config/sections/importResolverSection.ts";
export { sourceExportsSection } from "#project/structure/config/sections/sourceExportsSection.ts";
export { structureContractSection } from "#project/structure/config/sections/structureContractSection.ts";
export { structureOptionsSection } from "#project/structure/config/sections/structureOptionsSection.ts";
export { structureSection } from "#project/structure/config/sections/structureSection.ts";
// @end

// @barrel ports
export type * from "#project/structure/ports";
// @end
