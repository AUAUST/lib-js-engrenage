import {
  ruff,
  ruffConfigFile,
  ruffPyprojectTable,
} from "#tools/ruff/constants";
import { checkPyprojectTable } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Fails when a Python directory's `pyproject.toml` holds the table its synced
 * `ruff.toml` shadows.
 */
export async function checkRuffPyproject(config: LoadedConfig): Promise<void> {
  await checkPyprojectTable(config, {
    table: ruffPyprojectTable,
    file: ruffConfigFile,
    key: ruff,
  });
}
