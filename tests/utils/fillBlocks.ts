import { runSync } from "#project/sync/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

/**
 * Runs the `blocks` target and returns the staged content of `file`, discarding
 * every staged change.
 */
export async function fillBlocks(
  config: LoadedConfig,
  file: File,
): Promise<string | undefined> {
  await runSync(config, { names: ["blocks"] });

  const staged = await config.context.filesystem.read(file);

  config.context.filesystem.discard();

  return staged;
}
