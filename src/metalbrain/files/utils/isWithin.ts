import { isAbsolute, relative, resolve, sep } from "node:path";

import type { Directory } from "#types";

/**
 * Whether `path`, resolved against `base`, stays inside it; `base` itself
 * counts as inside.
 */
export function isWithin(base: Directory, path: string): boolean {
  const pathFromBase = relative(resolve(base), resolve(base, path));

  return (
    pathFromBase !== ".." &&
    !pathFromBase.startsWith(`..${sep}`) &&
    !isAbsolute(pathFromBase)
  );
}
