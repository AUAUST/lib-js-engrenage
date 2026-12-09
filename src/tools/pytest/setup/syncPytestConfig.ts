import { pytest, pytestConfigFile } from "#tools/pytest/constants";
import { writePythonConfigFiles } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Writes `pytest.toml` in each directory of an active foreign namespace
 * selecting Python, its `[pytest]` table from engrenage's defaults merged with
 * the `pytest` config key.
 */
export async function syncPytestConfig(config: LoadedConfig): Promise<void> {
  await writePythonConfigFiles(config, pytestConfigFile, pytest, {
    pytest: await config.resolve("pytest"),
  });
}
