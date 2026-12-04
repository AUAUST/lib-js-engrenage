// @barrel operations
export { resolveBaselineRuntime } from "#project/baseline/operations/resolveBaselineRuntime.ts";
// @end

// @barrel config/schemas
export { nodeMajorSchema } from "#project/baseline/config/schemas/nodeMajorSchema.ts";
// @end

// @barrel utils
export { addMonths } from "#project/baseline/utils/addMonths.ts";
export { assertBaselineSnapshot } from "#project/baseline/utils/assertBaselineSnapshot.ts";
export { findCurrentMonth } from "#project/baseline/utils/findCurrentMonth.ts";
export { includesEsLibrary } from "#project/baseline/utils/includesEsLibrary.ts";
export { listEsSelections } from "#project/baseline/utils/listEsSelections.ts";
export { qualifiesAtSnapshot } from "#project/baseline/utils/qualifiesAtSnapshot.ts";
export { resolveBaselineMinimums } from "#project/baseline/utils/resolveBaselineMinimums.ts";
export { resolveBuildTarget } from "#project/baseline/utils/resolveBuildTarget.ts";
export { resolveNodeRuntime } from "#project/baseline/utils/resolveNodeRuntime.ts";
export { selectEsLibraries } from "#project/baseline/utils/selectEsLibraries.ts";
// @end

// @barrel types
export type * from "#project/baseline/types/ApiGroup.ts";
export type * from "#project/baseline/types/Runtime.ts";
// @end
