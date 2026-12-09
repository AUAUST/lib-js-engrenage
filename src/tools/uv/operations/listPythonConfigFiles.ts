import { map } from "@auaust/toolkit/array";

import { listPythonDirectories } from "#tools/uv/operations/listPythonDirectories.ts";
import type { ConfigResolver } from "#project/config";
import type { File, Files } from "#types";

/**
 * The config file named `file` of each directory of an active foreign namespace
 * selecting Python, from the project root.
 */
export async function listPythonConfigFiles(
  config: ConfigResolver,
  file: File,
): Promise<Files> {
  const directories = await listPythonDirectories(config);

  return map(directories, ({ dir }) => `${dir}/${file}`);
}
