import { isAbsolute, relative, sep } from "node:path";

import { resolve } from "#foundation/filesystem/utils/resolve";
import type { Directory } from "#types/Directory";

/**
 * Whether `path`, resolved against `base`, stays inside it; `base` itself
 * counts as inside.
 */
export function isWithin(base: Directory | URL, path: string): boolean {
  const pathFromBase = relative(resolve(base), resolve(base, path));

  return (
    pathFromBase !== ".." &&
    !pathFromBase.startsWith(`..${sep}`) &&
    !isAbsolute(pathFromBase)
  );
}
