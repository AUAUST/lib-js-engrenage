// @barrel types
export type * from "#project/workspaces/types";
// @end

// @barrel config/schemas
export { nameSchema } from "#project/workspaces/config/schemas/nameSchema.ts";
export { workspaceSchema } from "#project/workspaces/config/schemas/workspaceSchema.ts";
export { workspacesSchema } from "#project/workspaces/config/schemas/workspacesSchema.ts";
// @end

// @barrel operations
export { listScopeConfigs } from "#project/workspaces/operations/listScopeConfigs.ts";
export { readScopeNames } from "#project/workspaces/operations/readScopeNames.ts";
export { readScopePackages } from "#project/workspaces/operations/readScopePackages.ts";
export { resolveWorkspaces } from "#project/workspaces/operations/resolveWorkspaces.ts";
// @end

// @barrel config/sections
export { discoverySection } from "#project/workspaces/config/sections/discoverySection.ts";
export { nameSection } from "#project/workspaces/config/sections/nameSection.ts";
export { scopesSection } from "#project/workspaces/config/sections/scopesSection.ts";
export { workspacesOptionsSection } from "#project/workspaces/config/sections/workspacesOptionsSection.ts";
export { workspacesSection } from "#project/workspaces/config/sections/workspacesSection.ts";
// @end
