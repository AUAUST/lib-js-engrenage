import { isEmptyArray } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { toMerged } from "@auaust/toolkit/merger";
import { keys } from "@auaust/toolkit/object";

import { ruff, ruffConfigFile } from "#tools/ruff/constants";
import { listPerFileIgnores } from "#tools/ruff/operations/listPerFileIgnores.ts";
import { writePythonConfigFiles } from "#tools/uv";
import type { LoadedConfig } from "#project/config";

/**
 * Writes `ruff.toml` in each directory of an active foreign namespace selecting
 * Python, from engrenage's defaults and the `ruff.ignores` slot's per-file
 * ignores, the `ruff` config key merged over both.
 */
export async function syncRuffConfig(config: LoadedConfig): Promise<void> {
  const [
    ignores,
    settings,
  ] = await awaitAll([listPerFileIgnores(config), config.resolve("ruff")]);

  await writePythonConfigFiles(
    config,
    ruffConfigFile,
    ruff,
    isEmptyArray(keys(ignores))
      ? settings
      : toMerged(
          {
            lint: { "per-file-ignores": ignores },
          },
          settings,
        ),
  );
}
