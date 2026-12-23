// @barrel apis
export type * from "#batiment/context/apis";
// @end

// @barrel ports
export type * from "#batiment/context/ports";
// @end

// @barrel types
export type * from "#batiment/context/types";
// @end

// @debt `load` and `discoverNamespace` are exported by hand outside any barrel block, since a block lists every module of its role and the other operations must stay private
export { discoverNamespace } from "#batiment/context/operations/discoverNamespace.ts";
export { load } from "#batiment/context/operations/load.ts";

// @barrel factories
export { createStructureDomainResolver } from "#batiment/context/factories/createStructureDomainResolver.ts";
export { createStructureRoleResolver } from "#batiment/context/factories/createStructureRoleResolver.ts";
export { createUnignoredFilesystem } from "#batiment/context/factories/createUnignoredFilesystem.ts";
// @end
