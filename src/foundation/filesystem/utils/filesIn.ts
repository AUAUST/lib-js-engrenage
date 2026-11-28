import { a } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";

import type { Directories } from "#types/Directories";
import type { Directory } from "#types/Directory";
import type { Glob } from "#types/Glob";
import type { Globs } from "#types/Globs";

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
