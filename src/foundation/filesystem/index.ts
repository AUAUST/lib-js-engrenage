// @barrel utils
export { createEntryLocator } from "#foundation/filesystem/utils/createEntryLocator.ts";
export { createGlobMatcher } from "#foundation/filesystem/utils/createGlobMatcher.ts";
export { escapeGlob } from "#foundation/filesystem/utils/escapeGlob.ts";
export { filesIn } from "#foundation/filesystem/utils/filesIn.ts";
export { formatSyncResult } from "#foundation/filesystem/utils/formatSyncResult.ts";
export { isBelow } from "#foundation/filesystem/utils/isBelow.ts";
export { isExcluded } from "#foundation/filesystem/utils/isExcluded.ts";
export { isMissingError } from "#foundation/filesystem/utils/isMissingError.ts";
export { isWithin } from "#foundation/filesystem/utils/isWithin.ts";
export { joinLocated } from "#foundation/filesystem/utils/joinLocated.ts";
export { relativeWithin } from "#foundation/filesystem/utils/relativeWithin.ts";
export { resolve } from "#foundation/filesystem/utils/resolve.ts";
export { resolveWithin } from "#foundation/filesystem/utils/resolveWithin.ts";
export { toPosixPath } from "#foundation/filesystem/utils/toPosixPath.ts";
export { withExtensions } from "#foundation/filesystem/utils/withExtensions.ts";
// @end

// @barrel apis
export type * from "#foundation/filesystem/apis";
// @end

// @barrel operations
export { findDirectories } from "#foundation/filesystem/operations/findDirectories.ts";
export { pathExists } from "#foundation/filesystem/operations/pathExists.ts";
export { readTextFile } from "#foundation/filesystem/operations/readTextFile.ts";
// @end

// @barrel factories
export { createFilesystem } from "#foundation/filesystem/factories/createFilesystem.ts";
export { createFilesystemView } from "#foundation/filesystem/factories/createFilesystemView.ts";
// @end
