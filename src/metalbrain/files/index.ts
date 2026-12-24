// @barrel ports
export type * from "#metalbrain/files/ports";
// @end

// @barrel utils
export { isMissingError } from "#metalbrain/files/utils/isMissingError.ts";
export { isWithin } from "#metalbrain/files/utils/isWithin.ts";
export { relativeWithin } from "#metalbrain/files/utils/relativeWithin.ts";
export { resolveWithin } from "#metalbrain/files/utils/resolveWithin.ts";
// @end

// @barrel operations
export { pathExists } from "#metalbrain/files/operations/pathExists.ts";
export { readTextFile } from "#metalbrain/files/operations/readTextFile.ts";
export { writeFileAtomically } from "#metalbrain/files/operations/writeFileAtomically.ts";
// @end
