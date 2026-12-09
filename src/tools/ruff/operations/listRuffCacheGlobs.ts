import { ruffCacheDirectory } from "#tools/ruff/constants";
import { listPythonDirectoryGlobs } from "#tools/uv";
import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

/**
 * Globs, from the project root, of Ruff's caches within the active foreign
 * namespaces selecting Python.
 */
export async function listRuffCacheGlobs(
  config: ConfigResolver,
): Promise<Globs> {
  return listPythonDirectoryGlobs(config, ruffCacheDirectory);
}
