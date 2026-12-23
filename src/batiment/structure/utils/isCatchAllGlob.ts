import { posix } from "node:path";

import type { Glob } from "#types";

/**
 * Whether `glob` matches a file whatever its name, or its name but for
 * the extension.
 */
export function isCatchAllGlob(glob: Glob): boolean {
  const name = posix.basename(glob);
  const dot = name.lastIndexOf(".");
  const stem = dot === -1 ? name : name.slice(0, dot);

  return stem === "*" || stem === "**";
}
