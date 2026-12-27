import { filter, map } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

import type { Globs } from "#types";

const treeSuffix = "/**";

/**
 * Lists `ignored` with the directory each `<directory>/**` glob covers, so a
 * listing skips that directory instead of descending into it.
 */
export function listSkipGlobs(ignored: Globs): Globs {
  return [
    ...ignored,
    ...map(
      filter(ignored, (glob) => endsWith(glob, treeSuffix)),
      (glob) => {
        return glob.slice(0, -treeSuffix.length);
      },
    ),
  ];
}
