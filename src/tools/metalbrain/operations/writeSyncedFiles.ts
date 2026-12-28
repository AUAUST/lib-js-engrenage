import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

interface SyncedParts {
  /**
   * The parts to write, every one the installed package has by default.
   */
  readonly parts?: readonly string[];
  /**
   * The parts to leave unwritten; one the installed package lacks is ignored.
   */
  readonly except?: readonly string[];
}

/**
 * Has metalbrain write the agent files of `config`'s project over the
 * files it staged.
 */
export async function writeSyncedFiles(
  config: LoadedConfig,
  selection: SyncedParts,
): Promise<void> {
  const {
    syncProject,
  } = await loadMetalbrain(config.context.root, ["syncProject"]);

  await syncProject(await loadHostedProject(config), selection);
}
