import { posix } from "node:path";

import { startsWith } from "@auaust/toolkit/string";

import type { Directory, File } from "#types";

/**
 * Whether `path` is `directory` or lies in it, both relative to the project root.
 */
export function holdsPath(directory: Directory, path: File): boolean {
  const inner = posix.relative(directory, path);

  return inner !== ".." && !startsWith(inner, "../");
}
