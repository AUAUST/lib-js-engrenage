import type { Globs } from "#types";

const treeSuffix = "/**";

/**
 * Lists `ignored` with the directory each `<directory>/**` glob covers, so a
 * listing skips that directory instead of descending into it.
 */
export function listSkipGlobs(ignored: Globs): Globs {
  return [
    ...ignored,
    ...ignored
      .filter((glob) => glob.endsWith(treeSuffix))
      .map((glob) => glob.slice(0, -treeSuffix.length)),
  ];
}
