import { relative } from "node:path";

import { resolveWithin } from "#foundation/filesystem/utils/resolveWithin.ts";
import { toPosixPath } from "#foundation/filesystem/utils/toPosixPath.ts";
import type { Directory } from "#types/Directory.ts";

/**
 * `path` relative to `base`, as a POSIX path.
 *
 * @throws When `path` escapes `base`.
 */
export function relativeWithin(base: Directory, path: string): string {
  return toPosixPath(relative(base, resolveWithin(base, path)));
}
