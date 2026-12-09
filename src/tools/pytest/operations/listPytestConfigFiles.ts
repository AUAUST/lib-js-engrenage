import { pytestConfigFile } from "#tools/pytest/constants";
import { listPythonConfigFiles } from "#tools/uv";
import type { ConfigResolver } from "#project/config";
import type { Files } from "#types";

/**
 * The `pytest.toml` of each directory of an active foreign namespace selecting
 * Python, from the project root.
 */
export async function listPytestConfigFiles(
  config: ConfigResolver,
): Promise<Files> {
  return listPythonConfigFiles(config, pytestConfigFile);
}
