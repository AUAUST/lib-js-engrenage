// @barrel config/declarers
export { declareEnvironmentTsconfig } from "#project/tsconfig/config/declarers/declareEnvironmentTsconfig.ts";
// @end

// @barrel utils
export { isLeftAlone } from "#project/tsconfig/utils/isLeftAlone.ts";
export { isPackageAlias } from "#project/tsconfig/utils/isPackageAlias.ts";
export { readTsconfigPaths } from "#project/tsconfig/utils/readTsconfigPaths.ts";
export { readTsconfigValue } from "#project/tsconfig/utils/readTsconfigValue.ts";
export { relativeToTsconfig } from "#project/tsconfig/utils/relativeToTsconfig.ts";
export { resolveTsconfig } from "#project/tsconfig/utils/resolveTsconfig.ts";
export { toJsonValue } from "#project/tsconfig/utils/toJsonValue.ts";
export { toTsconfigGlobs } from "#project/tsconfig/utils/toTsconfigGlobs.ts";
export { toTsconfigSpecifier } from "#project/tsconfig/utils/toTsconfigSpecifier.ts";
// @end

// @barrel types
export type * from "#project/tsconfig/types";
// @end

export {
  environmentDeclarationsFile,
  globalDeclarationsFile,
  unmanagedTsconfig,
} from "#project/tsconfig/constants";

// @barrel config/schemas
export { typescriptSchema } from "#project/tsconfig/config/schemas/typescriptSchema.ts";
// @end

// @barrel config/sections
export { tsconfigPathSection } from "#project/tsconfig/config/sections/tsconfigPathSection.ts";
export { tsconfigSection } from "#project/tsconfig/config/sections/tsconfigSection.ts";
export { typescriptOptionsSection } from "#project/tsconfig/config/sections/typescriptOptionsSection.ts";
export { typescriptSection } from "#project/tsconfig/config/sections/typescriptSection.ts";
// @end

// @barrel operations
export { locateTsconfigPath } from "#project/tsconfig/operations/locateTsconfigPath.ts";
export { resolvePathAliases } from "#project/tsconfig/operations/resolvePathAliases.ts";
export { resolveTsconfigPresets } from "#project/tsconfig/operations/resolveTsconfigPresets.ts";
// @end

// @barrel factories
export { createTsconfig } from "#project/tsconfig/factories/createTsconfig.ts";
// @end
