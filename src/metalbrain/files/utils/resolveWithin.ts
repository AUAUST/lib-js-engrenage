import { isAbsolute, relative, resolve, sep } from "node:path";

import type { Directory } from "#types";

/**
 * Resolves `paths` against `base`, refusing those outside it.
 *
 * @throws When the resolved path escapes `base`.
 */
export function resolveWithin(base: Directory, ...paths: string[]): string {
  const basePath = resolve(base);

  const path = resolve(basePath, ...paths);

  const pathFromBase = relative(basePath, path);

  if (
    pathFromBase === ".." ||
    pathFromBase.startsWith(`..${sep}`) ||
    isAbsolute(pathFromBase)
  ) {
    throw new Error(`Path "${paths.join(sep)}" escapes ${basePath}`);
  }

  return path;
}
