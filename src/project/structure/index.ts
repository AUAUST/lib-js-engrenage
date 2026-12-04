export { findImportCycles } from "#project/structure/operations/findImportCycles.ts";
export { listImportableEnvironments } from "#project/structure/operations/listImportableEnvironments.ts";
export { listImportedScopes } from "#project/structure/operations/listImportedScopes.ts";
export { reportStructure } from "#project/structure/operations/reportStructure.ts";
export { resolveAliases } from "#project/structure/operations/resolveAliases.ts";
export { resolveScopeExports } from "#project/structure/operations/resolveScopeExports.ts";

// @barrel types
export type * from "#project/structure/types/AliasesOption.ts";
export type * from "#project/structure/types/ImportableEnvironment.ts";
export type * from "#project/structure/types/ResolvedFiles.ts";
export type * from "#project/structure/types/ScopeImports.ts";
export type * from "#project/structure/types/StructureInput.ts";
// @end

// @barrel config/schemas
export { structureSchema } from "#project/structure/config/schemas/structureSchema.ts";
// @end

// @barrel utils
export { createImportResolver } from "#project/structure/utils/createImportResolver.ts";
export { isAliasedNamespaceKind } from "#project/structure/utils/isAliasedNamespaceKind.ts";
export { listDirectoryEnvironments } from "#project/structure/utils/listDirectoryEnvironments.ts";
export { listModuleExtensions } from "#project/structure/utils/listModuleExtensions.ts";
// @end

// @barrel config/sections
export { aliasesSection } from "#project/structure/config/sections/aliasesSection.ts";
export { aliasScopesSection } from "#project/structure/config/sections/aliasScopesSection.ts";
export { contextSection } from "#project/structure/config/sections/contextSection.ts";
export { effectsSection } from "#project/structure/config/sections/effectsSection.ts";
export { entitiesSection } from "#project/structure/config/sections/entitiesSection.ts";
export { environmentRolesSection } from "#project/structure/config/sections/environmentRolesSection.ts";
export { filesSection } from "#project/structure/config/sections/filesSection.ts";
export { importGrantsSection } from "#project/structure/config/sections/importGrantsSection.ts";
export { importResolverSection } from "#project/structure/config/sections/importResolverSection.ts";
export { sourceExportsSection } from "#project/structure/config/sections/sourceExportsSection.ts";
export { structureOptionsSection } from "#project/structure/config/sections/structureOptionsSection.ts";
export { structureSection } from "#project/structure/config/sections/structureSection.ts";
// @end

// @barrel ports
export type * from "#project/structure/ports/LayoutEntry.ts";
// @end
