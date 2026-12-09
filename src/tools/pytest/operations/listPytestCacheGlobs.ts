import { pytestCacheDirectory } from "#tools/pytest/constants";
import { listPythonDirectoryGlobs } from "#tools/uv";
import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

/**
 * Globs, from the project root, of pytest's caches within the active foreign
 * namespaces selecting Python.
 */
export async function listPytestCacheGlobs(
  config: ConfigResolver,
): Promise<Globs> {
  return listPythonDirectoryGlobs(config, pytestCacheDirectory);
}
