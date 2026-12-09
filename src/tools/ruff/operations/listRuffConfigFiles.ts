import { map } from "@auaust/toolkit/array";

import { ruffConfigFile } from "#tools/ruff/constants";
import { listPythonDirectories } from "#tools/uv";
import type { ConfigResolver } from "#project/config";
import type { Files } from "#types";

/**
 * The `ruff.toml` of each directory of an active foreign namespace selecting
 * Python, from the project root.
 */
export async function listRuffConfigFiles(
  config: ConfigResolver,
): Promise<Files> {
  const directories = await listPythonDirectories(config);

  return map(directories, ({ dir }) => `${dir}/${ruffConfigFile}`);
}
