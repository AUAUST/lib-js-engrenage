import { sep } from "node:path";

import { join } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

/**
 * `path` with each platform separator replaced by `/`.
 */
export function toPosixPath(path: string): string {
  return join(split(path, sep), "/");
}
