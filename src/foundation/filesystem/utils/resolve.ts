import { resolve as nodeResolve } from "node:path";
import { fileURLToPath } from "node:url";

import { isString } from "@auaust/toolkit";

import type { Directory } from "#types/Directory.ts";

/**
 * Node's `path.resolve`, also taking a file URL as `base`.
 */
export function resolve(base: Directory | URL, ...paths: string[]): string {
  const basePath = isString(base) ? base : fileURLToPath(base);

  return nodeResolve(basePath, ...paths);
}
