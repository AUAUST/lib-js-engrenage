// @barrel utils
export { createEntryLocator } from "#foundation/filesystem/utils/createEntryLocator.ts";
export { createGlobMatcher } from "#foundation/filesystem/utils/createGlobMatcher.ts";
export { escapeGlob } from "#foundation/filesystem/utils/escapeGlob.ts";
export { filesIn } from "#foundation/filesystem/utils/filesIn.ts";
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
export type * from "#foundation/filesystem/apis/Filesystem.ts";
// @end

// @barrel types
export type * from "#foundation/filesystem/types/FileFormatter.ts";
// @end

// @barrel operations
export { createFilesystem } from "#foundation/filesystem/operations/createFilesystem.ts";
export { createFilesystemView } from "#foundation/filesystem/operations/createFilesystemView.ts";
export { findDirectories } from "#foundation/filesystem/operations/findDirectories.ts";
export { importConfigFile } from "#foundation/filesystem/operations/importConfigFile.ts";
export { pathExists } from "#foundation/filesystem/operations/pathExists.ts";
export { readJsonFile } from "#foundation/filesystem/operations/readJsonFile.ts";
export { readTextFile } from "#foundation/filesystem/operations/readTextFile.ts";
export { writeFileAtomically } from "#foundation/filesystem/operations/writeFileAtomically.ts";
// @end
