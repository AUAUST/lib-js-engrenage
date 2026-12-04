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
export type * from "#project/tsconfig/types/EnvironmentTsconfig.ts";
export type * from "#project/tsconfig/types/ManagedEnvironmentTsconfig.ts";
export type * from "#project/tsconfig/types/ManagedTsconfigFields.ts";
export type * from "#project/tsconfig/types/PathAlias.ts";
export type * from "#project/tsconfig/types/PathAliases.ts";
export type * from "#project/tsconfig/types/Paths.ts";
export type * from "#project/tsconfig/types/ResolvedBaseTsconfig.ts";
export type * from "#project/tsconfig/types/ResolvedEnvironmentTsconfig.ts";
export type * from "#project/tsconfig/types/ResolvedEnvironmentTsconfigOption.ts";
export type * from "#project/tsconfig/types/ResolvedTypescript.ts";
export type * from "#project/tsconfig/types/Tsconfig.ts";
export type * from "#project/tsconfig/types/TsconfigKey.ts";
export type * from "#project/tsconfig/types/TsconfigProducer.ts";
export type * from "#project/tsconfig/types/TsconfigTarget.ts";
export type * from "#project/tsconfig/types/TypescriptInput.ts";
export type * from "#project/tsconfig/types/UnmanagedEnvironmentTsconfig.ts";
// @end

export {
  environmentDeclarationsFile,
  globalDeclarationsFile,
  unmanagedTsconfig,
} from "#project/tsconfig/constants.ts";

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
export { createTsconfig } from "#project/tsconfig/operations/createTsconfig.ts";
export { locateTsconfigPath } from "#project/tsconfig/operations/locateTsconfigPath.ts";
export { resolvePathAliases } from "#project/tsconfig/operations/resolvePathAliases.ts";
export { resolveTsconfigPresets } from "#project/tsconfig/operations/resolveTsconfigPresets.ts";
// @end
