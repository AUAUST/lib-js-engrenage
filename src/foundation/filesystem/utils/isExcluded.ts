import { join, some } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import type { File } from "#types";

/**
 * Whether `excluded` matches the root-relative `file` or a directory holding it.
 */
export function isExcluded(
  file: File,
  excluded: (path: File) => boolean,
): boolean {
  const segments = split(file, "/");

  return some(segments, (_, index) => {
    return excluded(join(segments.slice(0, index + 1), "/"));
  });
}
