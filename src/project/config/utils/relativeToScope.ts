import { posix } from "node:path";

import type { Directory } from "#types/Directory.ts";

/**
 * Rebases a project-root-relative path onto the scope at `scopeDir`.
 */
// @debt environment dirs stay project-root-relative while a scope's `context.root` is its own directory, so each consumer rebases them; the scope config could resolve them itself
export function relativeToScope(
  { scopeDir }: { scopeDir: Directory },
  path: string,
): string {
  return posix.relative(scopeDir, path);
}
