import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Has metalbrain write the `parts` of the agent files of `config`'s project
 * over the files it staged.
 */
export async function writeSyncedFiles(
  config: LoadedConfig,
  parts: readonly string[],
): Promise<void> {
  const {
    syncProject,
  } = await loadMetalbrain(config.context.root, ["syncProject"]);

  await syncProject(await loadHostedProject(config), { parts });
}
