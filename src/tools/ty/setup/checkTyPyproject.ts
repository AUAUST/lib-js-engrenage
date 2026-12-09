import { ty, tyConfigFile, tyPyprojectTable } from "#tools/ty/constants";
import { checkPyprojectTable } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Fails when a Python directory's `pyproject.toml` holds the table its synced
 * `ty.toml` shadows.
 */
export async function checkTyPyproject(config: LoadedConfig): Promise<void> {
  await checkPyprojectTable(config, {
    table: tyPyprojectTable,
    file: tyConfigFile,
    key: ty,
  });
}
