// @barrel config/declarers
export { declareLayout } from "#batiment/scopes/config/declarers/declareLayout.ts";
export { declareNamespaceKind } from "#batiment/scopes/config/declarers/declareNamespaceKind.ts";
export { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
export { declareStructureOptions } from "#batiment/scopes/config/declarers/declareStructureOptions.ts";
// @end

// @barrel ports
export type * from "#batiment/scopes/ports";
// @end

// @barrel types
export type * from "#batiment/scopes/types";
// @end

// @barrel config/schemas
export { domainExportsSchema } from "#batiment/scopes/config/schemas/domainExportsSchema.ts";
export { domainSchema } from "#batiment/scopes/config/schemas/domainSchema.ts";
export { internalsSchema } from "#batiment/scopes/config/schemas/internalsSchema.ts";
export { namespaceImportsSchema } from "#batiment/scopes/config/schemas/namespaceImportsSchema.ts";
export { namespaceKindsSchema } from "#batiment/scopes/config/schemas/namespaceKindsSchema.ts";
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
export { findGraphCycles } from "#batiment/scopes/utils/findGraphCycles.ts";
export { findMetafileField } from "#batiment/scopes/utils/findMetafileField.ts";
export { getNamespaceId } from "#batiment/scopes/utils/getNamespaceId.ts";
export { isInsideScope } from "#batiment/scopes/utils/isInsideScope.ts";
export { listGraphDiagnostics } from "#batiment/scopes/utils/listGraphDiagnostics.ts";
export { listNamespaces } from "#batiment/scopes/utils/listNamespaces.ts";
export { reconcileEnvironmentDirs } from "#batiment/scopes/utils/reconcileEnvironmentDirs.ts";
export { resolveNamespaceGrant } from "#batiment/scopes/utils/resolveNamespaceGrant.ts";
export { resolveNamespaceKind } from "#batiment/scopes/utils/resolveNamespaceKind.ts";
export { resolveStatement } from "#batiment/scopes/utils/resolveStatement.ts";
// @end

// @barrel apis
export type * from "#batiment/scopes/apis";
// @end

// @barrel operations
export { loadDomainContract } from "#batiment/scopes/operations/loadDomainContract.ts";
// @end
