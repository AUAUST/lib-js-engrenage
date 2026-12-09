import { ruff, ruffConfigFile } from "#tools/ruff/constants";
import { writePythonConfigFiles } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Writes `ruff.toml` in each directory of an active foreign namespace selecting
 * Python, from engrenage's defaults merged with the `ruff` config key.
 */
export async function syncRuffConfig(config: LoadedConfig): Promise<void> {
  await writePythonConfigFiles(
    config,
    ruffConfigFile,
    ruff,
    await config.resolve("ruff"),
  );
}
