// @barrel types
export type * from "#foundation/processes/types";
// @end

// @barrel operations
export { countProcessSlots } from "#foundation/processes/operations/countProcessSlots.ts";
export { isProcessAlive } from "#foundation/processes/operations/isProcessAlive.ts";
export { resolveBinary } from "#foundation/processes/operations/resolveBinary.ts";
export { runInSlots } from "#foundation/processes/operations/runInSlots.ts";
export { withProcessLock } from "#foundation/processes/operations/withProcessLock.ts";
// @end

// @barrel utils
export { ensureAnyOf } from "#foundation/processes/utils/ensureAnyOf.ts";
export { ensureIncludes } from "#foundation/processes/utils/ensureIncludes.ts";
export { ensureIncludesAll } from "#foundation/processes/utils/ensureIncludesAll.ts";
export { ensureUnset } from "#foundation/processes/utils/ensureUnset.ts";
export { getOptionsEnd } from "#foundation/processes/utils/getOptionsEnd.ts";
export { hasOption } from "#foundation/processes/utils/hasOption.ts";
export { isOptionOf } from "#foundation/processes/utils/isOptionOf.ts";
export { parseLockHolder } from "#foundation/processes/utils/parseLockHolder.ts";
// @end
