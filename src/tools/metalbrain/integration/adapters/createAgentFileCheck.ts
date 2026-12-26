import type { AgentFileCheck } from "@auaust/metalbrain/commands";

import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { SyncRun } from "#project/sync";

/**
 * The sync target running metalbrain's check `check` on the staged agent files.
 */
export function createAgentFileCheck(check: AgentFileCheck): SyncRun {
  return async (config) => {
    const {
      checkAgentFiles,
    } = await loadMetalbrain(config.context.root, "commands");

    const [failure] = await checkAgentFiles(await loadProjectSource(config), {
      checks: [check],
      reports: [],
    });

    if (failure !== undefined) {
      throw failure.error;
    }
  };
}
