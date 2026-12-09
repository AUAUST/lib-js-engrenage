import {
  pytest,
  pytestConfigFile,
  pytestPyprojectTable,
} from "#tools/pytest/constants";
import { checkPyprojectTable } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Fails when a Python directory's `pyproject.toml` holds the table its synced
 * `pytest.toml` shadows.
 */
export async function checkPytestPyproject(
  config: LoadedConfig,
): Promise<void> {
  await checkPyprojectTable(config, {
    table: pytestPyprojectTable,
    file: pytestConfigFile,
    key: pytest,
  });
}
