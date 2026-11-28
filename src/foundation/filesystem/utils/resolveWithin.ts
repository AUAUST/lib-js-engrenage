import { sep } from "node:path";

import { isWithin } from "#foundation/filesystem/utils/isWithin";
import { resolve } from "#foundation/filesystem/utils/resolve";
import type { Directory } from "#types/Directory";

/**
 * Resolves as `resolve` does, refusing paths outside `base`.
 *
 * @throws When the resolved path escapes `base`.
 */
export function resolveWithin(
  base: Directory | URL,
  ...paths: string[]
): string {
  const basePath = resolve(base);

  const path = resolve(basePath, ...paths);

  if (!isWithin(basePath, path)) {
    throw new Error(`Path "${paths.join(sep)}" escapes ${basePath}`);
  }

  return path;
}
