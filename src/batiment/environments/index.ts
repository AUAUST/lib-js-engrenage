// @barrel config/declarers
export { declareEnvironmentOptions } from "#batiment/environments/config/declarers/declareEnvironmentOptions.ts";
export { declareLanguages } from "#batiment/environments/config/declarers/declareLanguages.ts";
// @end

// @barrel ports
export type * from "#batiment/environments/ports";
// @end

// @barrel types
export type * from "#batiment/environments/types";
// @end

// @barrel utils
export { createEnvironmentPreset } from "#batiment/environments/utils/createEnvironmentPreset.ts";
export { getDirectoryEnvironment } from "#batiment/environments/utils/getDirectoryEnvironment.ts";
export { getEnvironmentCoverage } from "#batiment/environments/utils/getEnvironmentCoverage.ts";
export { getFileEnvironment } from "#batiment/environments/utils/getFileEnvironment.ts";
export { listEnvironmentInstances } from "#batiment/environments/utils/listEnvironmentInstances.ts";
export { listForeignPlacementGlobs } from "#batiment/environments/utils/listForeignPlacementGlobs.ts";
export { listForeignPlacements } from "#batiment/environments/utils/listForeignPlacements.ts";
export { resolveRegisteredEnvironments } from "#batiment/environments/utils/resolveRegisteredEnvironments.ts";
// @end

// @barrel config/schemas
export { environmentMetadataSchema } from "#batiment/environments/config/schemas/environmentMetadataSchema.ts";
// @end

// @barrel operations
export { discoverEnvironmentPlacements } from "#batiment/environments/operations/discoverEnvironmentPlacements.ts";
// @end
