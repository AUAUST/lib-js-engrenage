// @barrel types
export type * from "#foundation/processes/types/LockHolder.ts";
export type * from "#foundation/processes/types/ProcessResult.ts";
// @end

// @barrel operations
export { resolveBinary } from "#foundation/processes/operations/resolveBinary.ts";
export { runNodeFile } from "#foundation/processes/operations/runNodeFile.ts";
export { runProcess } from "#foundation/processes/operations/runProcess.ts";
export { spawnProcess } from "#foundation/processes/operations/spawnProcess.ts";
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
// @end
