// @barrel config/declarers
export { declareLayout } from "#batiment/scopes/config/declarers/declareLayout.ts";
export { declareNamespaceKind } from "#batiment/scopes/config/declarers/declareNamespaceKind.ts";
export { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
export { declareStructureOptions } from "#batiment/scopes/config/declarers/declareStructureOptions.ts";
// @end

// @barrel ports
export type * from "#batiment/scopes/ports/EnvironmentClaim.ts";
export type * from "#batiment/scopes/ports/NamespaceKind.ts";
// @end

// @barrel types
export type * from "#batiment/scopes/types/DiscoveredNamespace.ts";
export type * from "#batiment/scopes/types/DiscoveredWorkspace.ts";
export type * from "#batiment/scopes/types/DomainDeclaration.ts";
export type * from "#batiment/scopes/types/DomainInput.ts";
export type * from "#batiment/scopes/types/InwardPolicy.ts";
export type * from "#batiment/scopes/types/LayoutContext.ts";
export type * from "#batiment/scopes/types/NamespaceDeclaration.ts";
export type * from "#batiment/scopes/types/NamespaceGrant.ts";
export type * from "#batiment/scopes/types/NamespaceImports.ts";
export type * from "#batiment/scopes/types/NamespaceImportsInput.ts";
export type * from "#batiment/scopes/types/NamespaceInput.ts";
export type * from "#batiment/scopes/types/NamespaceInstance.ts";
export type * from "#batiment/scopes/types/NamespaceKindPreset.ts";
export type * from "#batiment/scopes/types/NamespaceRelation.ts";
export type * from "#batiment/scopes/types/Scope.ts";
export type * from "#batiment/scopes/types/ScopeTree.ts";
export type * from "#batiment/scopes/types/TestVariant.ts";
// @end

// @barrel config/schemas
export { debtSchema } from "#batiment/scopes/config/schemas/debtSchema.ts";
export { domainExportsSchema } from "#batiment/scopes/config/schemas/domainExportsSchema.ts";
export { domainMetadataSchema } from "#batiment/scopes/config/schemas/domainMetadataSchema.ts";
export { domainSchema } from "#batiment/scopes/config/schemas/domainSchema.ts";
export { namespaceImportsSchema } from "#batiment/scopes/config/schemas/namespaceImportsSchema.ts";
export { namespaceMetadataSchema } from "#batiment/scopes/config/schemas/namespaceMetadataSchema.ts";
export { namespaceSchema } from "#batiment/scopes/config/schemas/namespaceSchema.ts";
export { schemaReferenceSchema } from "#batiment/scopes/config/schemas/schemaReferenceSchema.ts";
export { structureKeySchema } from "#batiment/scopes/config/schemas/structureKeySchema.ts";
export { workspaceMetadataSchema } from "#batiment/scopes/config/schemas/workspaceMetadataSchema.ts";
// @end

// @barrel utils
export { createNamespaceKindPreset } from "#batiment/scopes/utils/createNamespaceKindPreset.ts";
export { createScopeFinder } from "#batiment/scopes/utils/createScopeFinder.ts";
export { createScopeTree } from "#batiment/scopes/utils/createScopeTree.ts";
export { findMetafileField } from "#batiment/scopes/utils/findMetafileField.ts";
export { getNamespaceId } from "#batiment/scopes/utils/getNamespaceId.ts";
export { listNamespaces } from "#batiment/scopes/utils/listNamespaces.ts";
export { reconcileEnvironmentDirs } from "#batiment/scopes/utils/reconcileEnvironmentDirs.ts";
export { resolveNamespaceKind } from "#batiment/scopes/utils/resolveNamespaceKind.ts";
// @end
