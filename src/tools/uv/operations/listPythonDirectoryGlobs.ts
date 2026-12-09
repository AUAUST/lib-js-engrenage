import { map } from "@auaust/toolkit/array";

import { listPythonDirectories } from "#tools/uv/operations/listPythonDirectories.ts";
import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

/**
 * Globs, from the project root, of the files of every directory named `name`
 * within the active foreign namespaces selecting Python.
 */
export async function listPythonDirectoryGlobs(
  config: ConfigResolver,
  name: string,
): Promise<Globs> {
  const directories = await listPythonDirectories(config);

  return map(directories, ({ dir }) => `${dir}/**/${name}/**`);
}
