import { ruffConfigFile } from "#tools/ruff/constants";
import { listPythonConfigFiles } from "#tools/uv";
import type { ConfigResolver } from "#project/config";
import type { Files } from "#types";

/**
 * The `ruff.toml` of each directory of an active foreign namespace selecting
 * Python, from the project root.
 */
export async function listRuffConfigFiles(
  config: ConfigResolver,
): Promise<Files> {
  return listPythonConfigFiles(config, ruffConfigFile);
}
