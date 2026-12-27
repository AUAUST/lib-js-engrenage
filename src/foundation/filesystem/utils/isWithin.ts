import { isAbsolute, relative, sep } from "node:path";

import { startsWith } from "@auaust/toolkit/string";

import { resolve } from "#foundation/filesystem/utils/resolve.ts";
import type { Directory } from "#types";

/**
 * Whether `path`, resolved against `base`, stays inside it; `base` itself
 * counts as inside.
 */
export function isWithin(base: Directory | URL, path: string): boolean {
  const pathFromBase = relative(resolve(base), resolve(base, path));

  return (
    pathFromBase !== ".." &&
    !startsWith(pathFromBase, `..${sep}`) &&
    !isAbsolute(pathFromBase)
  );
}
