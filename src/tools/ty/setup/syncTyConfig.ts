import { ty, tyConfigFile } from "#tools/ty/constants";
import { writePythonConfigFiles } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Writes `ty.toml` in each directory of an active foreign namespace selecting
 * Python, from engrenage's defaults merged with the `ty` config key.
 */
export async function syncTyConfig(config: LoadedConfig): Promise<void> {
  await writePythonConfigFiles(
    config,
    tyConfigFile,
    ty,
    await config.resolve("ty"),
  );
}
