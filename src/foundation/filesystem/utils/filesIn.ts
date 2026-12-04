import { a } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";

import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";
import type { Glob } from "#types/Glob.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * Each glob of `files` under each of `directories`, a `.` directory leaving
 * the globs as they are.
 */
export function filesIn(
  directories: Directory | Directories,
  files: Glob | Globs,
): Globs {
  return flatMap(a(directories), (directory) => {
    return map(a(files), (glob) => {
      return directory === "." ? glob : `${directory}/${glob}`;
    });
  });
}
