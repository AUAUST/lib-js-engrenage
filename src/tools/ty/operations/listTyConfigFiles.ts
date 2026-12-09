import { tyConfigFile } from "#tools/ty/constants";
import { listPythonConfigFiles } from "#tools/uv";
import type { ConfigResolver } from "#project/config";
import type { Files } from "#types";

/**
 * The `ty.toml` of each directory of an active foreign namespace selecting
 * Python, from the project root.
 */
export async function listTyConfigFiles(
  config: ConfigResolver,
): Promise<Files> {
  return listPythonConfigFiles(config, tyConfigFile);
}
