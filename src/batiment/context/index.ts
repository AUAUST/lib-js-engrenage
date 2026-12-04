// @barrel apis
export type * from "#batiment/context/apis/LoadedContext.ts";
// @end

// @barrel ports
export type * from "#batiment/context/ports/ContextPort.ts";
// @end

// @barrel types
export type * from "#batiment/context/types/ContextDiscovery.ts";
export type * from "#batiment/context/types/DiscoveredScope.ts";
export type * from "#batiment/context/types/EnvironmentDiscovery.ts";
export type * from "#batiment/context/types/ExpectedWorkspaces.ts";
export type * from "#batiment/context/types/ExtraWorkspaces.ts";
export type * from "#batiment/context/types/MatchedWorkspace.ts";
export type * from "#batiment/context/types/NamespaceDeclarations.ts";
export type * from "#batiment/context/types/NamespaceDiscovery.ts";
export type * from "#batiment/context/types/NamespacePlacement.ts";
export type * from "#batiment/context/types/RootFacts.ts";
export type * from "#batiment/context/types/ScopeDeclarations.ts";
export type * from "#batiment/context/types/ScopeRegistry.ts";
export type * from "#batiment/context/types/WorkspaceExpectation.ts";
// @end

// @debt `load` and `discoverNamespace` are exported by hand outside any barrel block, since a block lists every module of its role and the other operations must stay private
export { discoverNamespace } from "#batiment/context/operations/discoverNamespace.ts";
export { load } from "#batiment/context/operations/load.ts";
