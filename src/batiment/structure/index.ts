// @barrel apis
export type * from "#batiment/structure/apis";
// @end

// @barrel types
export type * from "#batiment/structure/types";
// @end

// @barrel ports
export type * from "#batiment/structure/ports";
// @end

// @barrel utils
export { checkBoundary } from "#batiment/structure/utils/checkBoundary.ts";
export { checkLayers } from "#batiment/structure/utils/checkLayers.ts";
export { checkNamespaces } from "#batiment/structure/utils/checkNamespaces.ts";
export { checkPeerOrder } from "#batiment/structure/utils/checkPeerOrder.ts";
export { checkScopes } from "#batiment/structure/utils/checkScopes.ts";
export { checkSurfaces } from "#batiment/structure/utils/checkSurfaces.ts";
export { checkTests } from "#batiment/structure/utils/checkTests.ts";
export { classifyEntityFile } from "#batiment/structure/utils/classifyEntityFile.ts";
export { collectStructureNodes } from "#batiment/structure/utils/collectStructureNodes.ts";
export { constrainsFileRole } from "#batiment/structure/utils/constrainsFileRole.ts";
export { createEntityIndex } from "#batiment/structure/utils/createEntityIndex.ts";
export { createMirrorClassifier } from "#batiment/structure/utils/createMirrorClassifier.ts";
export { createProjectEntityIndex } from "#batiment/structure/utils/createProjectEntityIndex.ts";
export { createRootFileLocator } from "#batiment/structure/utils/createRootFileLocator.ts";
export { createStrayClassifier } from "#batiment/structure/utils/createStrayClassifier.ts";
export { createStructureEntity } from "#batiment/structure/utils/createStructureEntity.ts";
export { createStructureTree } from "#batiment/structure/utils/createStructureTree.ts";
export { createVariantResolver } from "#batiment/structure/utils/createVariantResolver.ts";
export { crossesScopes } from "#batiment/structure/utils/crossesScopes.ts";
export { describeNamespaces } from "#batiment/structure/utils/describeNamespaces.ts";
export { describeStray } from "#batiment/structure/utils/describeStray.ts";
export { extendEntityLineage } from "#batiment/structure/utils/extendEntityLineage.ts";
export { extendRoleLocation } from "#batiment/structure/utils/extendRoleLocation.ts";
export { findStructureAliases } from "#batiment/structure/utils/findStructureAliases.ts";
export { flattenStructure } from "#batiment/structure/utils/flattenStructure.ts";
export { getAliasSpecifier } from "#batiment/structure/utils/getAliasSpecifier.ts";
export { getDirectoryRoles } from "#batiment/structure/utils/getDirectoryRoles.ts";
export { getImportCategory } from "#batiment/structure/utils/getImportCategory.ts";
export { getLineageDirectory } from "#batiment/structure/utils/getLineageDirectory.ts";
export { getLocalRoleName } from "#batiment/structure/utils/getLocalRoleName.ts";
export { getNamespaceCategory } from "#batiment/structure/utils/getNamespaceCategory.ts";
export { getNamespaceRootRole } from "#batiment/structure/utils/getNamespaceRootRole.ts";
export { getRootDirectory } from "#batiment/structure/utils/getRootDirectory.ts";
export { getRootEntryFile } from "#batiment/structure/utils/getRootEntryFile.ts";
export { getStructureCardinality } from "#batiment/structure/utils/getStructureCardinality.ts";
export { getStructureLayer } from "#batiment/structure/utils/getStructureLayer.ts";
export { groupRoleFiles } from "#batiment/structure/utils/groupRoleFiles.ts";
export { inheritPublicRoles } from "#batiment/structure/utils/inheritPublicRoles.ts";
export { isCatchAllGlob } from "#batiment/structure/utils/isCatchAllGlob.ts";
export { isEntryReference } from "#batiment/structure/utils/isEntryReference.ts";
export { isPlaced } from "#batiment/structure/utils/isPlaced.ts";
export { isPublicRole } from "#batiment/structure/utils/isPublicRole.ts";
export { isViolatingNode } from "#batiment/structure/utils/isViolatingNode.ts";
export { listAddressCollisions } from "#batiment/structure/utils/listAddressCollisions.ts";
export { listBlockingDiagnostics } from "#batiment/structure/utils/listBlockingDiagnostics.ts";
export { listDeclaredOptionPaths } from "#batiment/structure/utils/listDeclaredOptionPaths.ts";
export { listDirectoriesRootDiagnostics } from "#batiment/structure/utils/listDirectoriesRootDiagnostics.ts";
export { listDirectoryLineages } from "#batiment/structure/utils/listDirectoryLineages.ts";
export { listEnabledRolePaths } from "#batiment/structure/utils/listEnabledRolePaths.ts";
export { listImportableDirectories } from "#batiment/structure/utils/listImportableDirectories.ts";
export { listKindConflictPaths } from "#batiment/structure/utils/listKindConflictPaths.ts";
export { listLayoutDiagnostics } from "#batiment/structure/utils/listLayoutDiagnostics.ts";
export { listMirrorRoots } from "#batiment/structure/utils/listMirrorRoots.ts";
export { listNamedFileRoles } from "#batiment/structure/utils/listNamedFileRoles.ts";
export { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
export { listNodeViolations } from "#batiment/structure/utils/listNodeViolations.ts";
export { listSharedPathDiagnostics } from "#batiment/structure/utils/listSharedPathDiagnostics.ts";
export { listStrayFiles } from "#batiment/structure/utils/listStrayFiles.ts";
export { listStructureDiagnostics } from "#batiment/structure/utils/listStructureDiagnostics.ts";
export { listStructureRoles } from "#batiment/structure/utils/listStructureRoles.ts";
export { listTestsRootDiagnostics } from "#batiment/structure/utils/listTestsRootDiagnostics.ts";
export { listUnreachedDeclarations } from "#batiment/structure/utils/listUnreachedDeclarations.ts";
export { loosenStructureNode } from "#batiment/structure/utils/loosenStructureNode.ts";
export { matchFileRole } from "#batiment/structure/utils/matchFileRole.ts";
export { mergeStructureMetadata } from "#batiment/structure/utils/mergeStructureMetadata.ts";
export { qualifyPath } from "#batiment/structure/utils/qualifyPath.ts";
export { renderCardinalityViolation } from "#batiment/structure/utils/renderCardinalityViolation.ts";
export { renderDebtNote } from "#batiment/structure/utils/renderDebtNote.ts";
export { renderEffectCeilings } from "#batiment/structure/utils/renderEffectCeilings.ts";
export { renderImportCycle } from "#batiment/structure/utils/renderImportCycle.ts";
export { renderImportCycles } from "#batiment/structure/utils/renderImportCycles.ts";
export { renderNamespaceMap } from "#batiment/structure/utils/renderNamespaceMap.ts";
export { renderProjectMap } from "#batiment/structure/utils/renderProjectMap.ts";
export { renderProjectMapRoles } from "#batiment/structure/utils/renderProjectMapRoles.ts";
export { renderPurpose } from "#batiment/structure/utils/renderPurpose.ts";
export { renderStructure } from "#batiment/structure/utils/renderStructure.ts";
export { renderStructureDiagnostic } from "#batiment/structure/utils/renderStructureDiagnostic.ts";
export { renderStructureLabel } from "#batiment/structure/utils/renderStructureLabel.ts";
export { resolveNamespaceGrants } from "#batiment/structure/utils/resolveNamespaceGrants.ts";
export { selectDirectoryDeclarations } from "#batiment/structure/utils/selectDirectoryDeclarations.ts";
// @end

// @barrel operations
export { assembleStructureReport } from "#batiment/structure/operations/assembleStructureReport.ts";
export { findImportCycles } from "#batiment/structure/operations/findImportCycles.ts";
// @end
