import { sep } from "node:path";

import { join } from "@auaust/toolkit/array";

import { isWithin } from "#foundation/filesystem/utils/isWithin.ts";
import { resolve } from "#foundation/filesystem/utils/resolve.ts";
import type { Directory } from "#types";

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
    throw new Error(`Path "${join(paths, sep)}" escapes ${basePath}`);
  }

  return path;
}
