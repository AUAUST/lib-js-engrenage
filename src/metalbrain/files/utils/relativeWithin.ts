import { relative, sep } from "node:path";

import { resolveWithin } from "#metalbrain/files/utils/resolveWithin.ts";
import type { Directory } from "#types";

/**
 * `path` relative to `base`, as a POSIX path.
 *
 * @throws When `path` escapes `base`.
 */
export function relativeWithin(base: Directory, path: string): string {
  return relative(base, resolveWithin(base, path)).split(sep).join("/");
}
