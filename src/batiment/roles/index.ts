// @barrel config/schemas
export { omitRolesSchema } from "#batiment/roles/config/schemas/omitRolesSchema.ts";
export { reexportSchema } from "#batiment/roles/config/schemas/reexportSchema.ts";
export { roleExportsSchema } from "#batiment/roles/config/schemas/roleExportsSchema.ts";
export { roleGlobsSchema } from "#batiment/roles/config/schemas/roleGlobsSchema.ts";
export { roleNameSchema } from "#batiment/roles/config/schemas/roleNameSchema.ts";
export { roleRulesSchema } from "#batiment/roles/config/schemas/roleRulesSchema.ts";
export { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
export { rolesSchema } from "#batiment/roles/config/schemas/rolesSchema.ts";
// @end

// @barrel config/declarers
export { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
// @end

// @barrel types
export type * from "#batiment/roles/types/NamespaceRoles.ts";
export type * from "#batiment/roles/types/ReexportMode.ts";
export type * from "#batiment/roles/types/ResolvedRoleContract.ts";
export type * from "#batiment/roles/types/ResolvedRoleExports.ts";
export type * from "#batiment/roles/types/ResolvedRoles.ts";
export type * from "#batiment/roles/types/Role.ts";
export type * from "#batiment/roles/types/RoleDefinition.ts";
export type * from "#batiment/roles/types/RoleInput.ts";
export type * from "#batiment/roles/types/RoleLocation.ts";
export type * from "#batiment/roles/types/RoleLocationMember.ts";
export type * from "#batiment/roles/types/RolePreset.ts";
export type * from "#batiment/roles/types/RoleRegistry.ts";
export type * from "#batiment/roles/types/RoleRules.ts";
// @end

// @barrel utils
export { completeRole } from "#batiment/roles/utils/completeRole.ts";
export { createRolePreset } from "#batiment/roles/utils/createRolePreset.ts";
export { fillRolePlaceholders } from "#batiment/roles/utils/fillRolePlaceholders.ts";
export { getEntryFile } from "#batiment/roles/utils/getEntryFile.ts";
export { getExecutableFile } from "#batiment/roles/utils/getExecutableFile.ts";
export { getIndexFile } from "#batiment/roles/utils/getIndexFile.ts";
export { getProgramFile } from "#batiment/roles/utils/getProgramFile.ts";
export { isLocatedRoleFile } from "#batiment/roles/utils/isLocatedRoleFile.ts";
export { listDiscoveredGlobs } from "#batiment/roles/utils/listDiscoveredGlobs.ts";
export { listNamespaceRoles } from "#batiment/roles/utils/listNamespaceRoles.ts";
export { listReexportModes } from "#batiment/roles/utils/listReexportModes.ts";
export { listRolePlaceholders } from "#batiment/roles/utils/listRolePlaceholders.ts";
export { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
export { registerRoles } from "#batiment/roles/utils/registerRoles.ts";
export { resolveRoles } from "#batiment/roles/utils/resolveRoles.ts";
export { role } from "#batiment/roles/utils/role.ts";
// @end
