import type { AgentFilePart } from "@auaust/metalbrain/commands";

import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Has metalbrain write the `parts` of the agent files of `config`'s project over
 * the files it staged, `settings` creating `.claude/settings.json`.
 */
export async function writeSyncedFiles(
  config: LoadedConfig,
  options: {
    readonly parts: readonly AgentFilePart[];
    readonly settings?: boolean;
  },
): Promise<void> {
  const {
    writeAgentFiles,
  } = await loadMetalbrain(config.context.root, "commands");

  await writeAgentFiles(await loadProjectSource(config), options);
}
