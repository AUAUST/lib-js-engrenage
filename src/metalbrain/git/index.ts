// @barrel operations
export { listChangedLines } from "#metalbrain/git/operations/listChangedLines.ts";
export { listUnsharedPaths } from "#metalbrain/git/operations/listUnsharedPaths.ts";
export { runGit } from "#metalbrain/git/operations/runGit.ts";
// @end

// @barrel utils
export { createIgnoreMatcher } from "#metalbrain/git/utils/createIgnoreMatcher.ts";
export { normalizeInnerPath } from "#metalbrain/git/utils/normalizeInnerPath.ts";
// @end

// @barrel types
export type * from "#metalbrain/git/types";
// @end
